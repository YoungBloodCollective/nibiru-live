import Foundation
import UIKit
import Capacitor
import MultipeerConnectivity
import Network
import AVFoundation

@objc(MultipeerMeshPlugin)
public class MultipeerMeshPlugin: CAPPlugin, CAPBridgedPlugin, MCSessionDelegate, MCNearbyServiceAdvertiserDelegate, MCNearbyServiceBrowserDelegate {
    public let identifier = "MultipeerMeshPlugin"
    public let jsName = "MultipeerMesh"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "start", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "stop", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "send", returnType: CAPPluginReturnPromise)
    ]

    private let serviceType = "nibiru-mesh"
    private var myId = ""
    private var me: MCPeerID?
    private var session: MCSession?
    private var advertiser: MCNearbyServiceAdvertiser?
    private var browser: MCNearbyServiceBrowser?
    private var connected: [MCPeerID: String] = [:]
    private var discovered: [MCPeerID: (id: String, at: Date)] = [:]
    private var pendingSince: [MCPeerID: Date] = [:]
    private var watchdog: Timer?
    private var lan: LanLink?
    private var nick = "Nibiru"
    private var awayAt: Date?

    public override func load() {
        let nc = NotificationCenter.default
        nc.addObserver(forName: UIApplication.didEnterBackgroundNotification, object: nil, queue: .main) { [weak self] _ in self?.awayAt = Date() }
        nc.addObserver(forName: UIApplication.willEnterForegroundNotification, object: nil, queue: .main) { [weak self] _ in self?.wake() }
    }

    private func wake() {
        let away = awayAt.map { Date().timeIntervalSince($0) } ?? 0
        awayAt = nil
        guard session != nil, away > 8 else { return }
        advertiser?.stopAdvertisingPeer()
        browser?.stopBrowsingForPeers()
        discovered.removeAll()
        pendingSince.removeAll()
        advertiser?.startAdvertisingPeer()
        browser?.startBrowsingForPeers()
        if let old = lan {
            for id in old.conns.keys where !connected.values.contains(id) { notifyListeners("peerDisconnected", data: ["id": id]) }
            old.stop()
            let fresh = LanLink(myId: myId, nick: nick)
            fresh.onUp = old.onUp
            fresh.onDown = old.onDown
            fresh.onData = old.onData
            fresh.onError = old.onError
            lan = fresh
            fresh.start()
        }
        UIApplication.shared.isIdleTimerDisabled = true
        emitPaths()
    }

    @objc func start(_ call: CAPPluginCall) {
        let nick = String((call.getString("name") ?? "Nibiru").prefix(24))
        DispatchQueue.main.async {
            self.teardown()
            self.nick = nick
            self.myId = String(UUID().uuidString.replacingOccurrences(of: "-", with: "").prefix(12)).lowercased()
            let me = MCPeerID(displayName: Self.displayName(id: self.myId, nick: nick))
            let session = MCSession(peer: me, securityIdentity: nil, encryptionPreference: .required)
            session.delegate = self
            let advertiser = MCNearbyServiceAdvertiser(peer: me, discoveryInfo: ["id": self.myId], serviceType: self.serviceType)
            advertiser.delegate = self
            let browser = MCNearbyServiceBrowser(peer: me, serviceType: self.serviceType)
            browser.delegate = self
            self.me = me
            self.session = session
            self.advertiser = advertiser
            self.browser = browser
            advertiser.startAdvertisingPeer()
            browser.startBrowsingForPeers()
            self.watchdog = Timer.scheduledTimer(withTimeInterval: 3, repeats: true) { [weak self] _ in self?.tick() }
            let lan = LanLink(myId: self.myId, nick: nick)
            lan.onUp = { [weak self] id, name in
                guard let self = self else { return }
                if !self.connected.values.contains(id) { self.notifyListeners("peerConnected", data: ["id": id, "name": name]) }
                self.emitPaths()
            }
            lan.onDown = { [weak self] id in
                guard let self = self else { return }
                if !self.connected.values.contains(id) { self.notifyListeners("peerDisconnected", data: ["id": id]) }
                self.emitPaths()
            }
            lan.onData = { [weak self] id, text in self?.notifyListeners("message", data: ["from": id, "data": text]) }
            lan.onError = { msg in NSLog("NibiruMesh %@", msg) }
            self.lan = lan
            lan.start()
            UIApplication.shared.isIdleTimerDisabled = true
            try? AVAudioSession.sharedInstance().setCategory(.playAndRecord, mode: .default, options: [.defaultToSpeaker, .allowBluetoothA2DP])
            try? AVAudioSession.sharedInstance().setActive(true)
            self.notifyListeners("status", data: ["state": "on", "detail": "Prin WiFi, cu legătura directă ca rezervă"])
            call.resolve()
        }
    }

    @objc func stop(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            self.teardown()
            call.resolve()
        }
    }

    @objc func send(_ call: CAPPluginCall) {
        let ids = Set(call.getArray("peerIds", String.self) ?? [])
        guard let text = call.getString("data"), let data = text.data(using: .utf8) else {
            call.reject("data lipsă")
            return
        }
        DispatchQueue.main.async {
            guard let session = self.session else {
                call.reject("mesh oprit")
                return
            }
            var viaDirect = Set<String>()
            for id in ids {
                if self.lan?.conns[id] != nil { self.lan?.send(text, to: id) } else { viaDirect.insert(id) }
            }
            let targets = self.connected.filter { viaDirect.contains($0.value) }.map { $0.key }
            if !targets.isEmpty { try? session.send(data, toPeers: targets, with: .reliable) }
            call.resolve()
        }
    }

    private func teardown() {
        watchdog?.invalidate()
        watchdog = nil
        advertiser?.stopAdvertisingPeer()
        browser?.stopBrowsingForPeers()
        session?.disconnect()
        let ids = Set(connected.values).union(lan.map { Array($0.conns.keys) } ?? [])
        for id in ids { notifyListeners("peerDisconnected", data: ["id": id]) }
        lan?.stop()
        lan = nil
        connected.removeAll()
        notifyListeners("paths", data: ["wifi": 0, "direct": 0])
        discovered.removeAll()
        pendingSince.removeAll()
        advertiser = nil
        browser = nil
        session = nil
        me = nil
        UIApplication.shared.isIdleTimerDisabled = false
    }

    private func tryInvite(_ peer: MCPeerID) {
        guard let session = session, let browser = browser, peer != me, connected[peer] == nil, let found = discovered[peer] else { return }
        if let since = pendingSince[peer], Date().timeIntervalSince(since) < 12 { return }
        let leader = myId < found.id
        guard leader || Date().timeIntervalSince(found.at) > 6 else { return }
        pendingSince[peer] = Date()
        browser.invitePeer(peer, to: session, withContext: nil, timeout: 10)
    }

    private func emitPaths() {
        let ids = Set(connected.values).union(lan.map { Array($0.conns.keys) } ?? [])
        let wifi = ids.filter { lan?.conns[$0] != nil }.count
        notifyListeners("paths", data: ["wifi": wifi, "direct": ids.count - wifi])
    }

    private func isUp(_ id: String) -> Bool {
        connected.values.contains(id) || lan?.conns[id] != nil
    }

    private func tick() {
        for peer in discovered.keys { tryInvite(peer) }
    }

    private static func displayName(id: String, nick: String) -> String {
        var name = "\(id)|\(nick)"
        while name.utf8.count > 63 { name.removeLast() }
        return name
    }

    private static func parse(_ peer: MCPeerID) -> (id: String, name: String) {
        let parts = peer.displayName.split(separator: "|", maxSplits: 1).map(String.init)
        return (parts.first ?? peer.displayName, parts.count > 1 ? parts[1] : peer.displayName)
    }

    public func browser(_ browser: MCNearbyServiceBrowser, foundPeer peerID: MCPeerID, withDiscoveryInfo info: [String: String]?) {
        DispatchQueue.main.async {
            guard peerID != self.me else { return }
            let theirId = info?["id"] ?? Self.parse(peerID).id
            if self.discovered[peerID] == nil { self.discovered[peerID] = (theirId, Date()) }
            self.tryInvite(peerID)
        }
    }

    public func browser(_ browser: MCNearbyServiceBrowser, lostPeer peerID: MCPeerID) {
        DispatchQueue.main.async {
            self.discovered.removeValue(forKey: peerID)
            self.pendingSince.removeValue(forKey: peerID)
        }
    }

    public func browser(_ browser: MCNearbyServiceBrowser, didNotStartBrowsingForPeers error: Error) {
        DispatchQueue.main.async {
            self.notifyListeners("status", data: ["state": "error", "detail": "Căutarea nu a pornit: \(error.localizedDescription)"])
        }
    }

    public func advertiser(_ advertiser: MCNearbyServiceAdvertiser, didReceiveInvitationFromPeer peerID: MCPeerID, withContext context: Data?, invitationHandler: @escaping (Bool, MCSession?) -> Void) {
        DispatchQueue.main.async {
            guard let session = self.session, self.connected[peerID] == nil else {
                invitationHandler(false, nil)
                return
            }
            invitationHandler(true, session)
        }
    }

    public func advertiser(_ advertiser: MCNearbyServiceAdvertiser, didNotStartAdvertisingPeer error: Error) {
        DispatchQueue.main.async {
            self.notifyListeners("status", data: ["state": "error", "detail": "Vizibilitatea nu a pornit: \(error.localizedDescription)"])
        }
    }

    public func session(_ session: MCSession, peer peerID: MCPeerID, didChange state: MCSessionState) {
        DispatchQueue.main.async {
            guard session === self.session else { return }
            switch state {
            case .connected:
                self.pendingSince.removeValue(forKey: peerID)
                let p = Self.parse(peerID)
                if self.connected[peerID] == nil {
                    let wasUp = self.isUp(p.id)
                    self.connected[peerID] = p.id
                    if !wasUp { self.notifyListeners("peerConnected", data: ["id": p.id, "name": p.name]) }
                    self.emitPaths()
                }
            case .notConnected:
                self.pendingSince.removeValue(forKey: peerID)
                if let id = self.connected.removeValue(forKey: peerID) {
                    if !self.isUp(id) { self.notifyListeners("peerDisconnected", data: ["id": id]) }
                    self.emitPaths()
                    if var found = self.discovered[peerID] {
                        found.at = Date()
                        self.discovered[peerID] = found
                    }
                    DispatchQueue.main.asyncAfter(deadline: .now() + 1.5) { [weak self] in self?.tryInvite(peerID) }
                }
            default:
                break
            }
        }
    }

    public func session(_ session: MCSession, didReceive data: Data, fromPeer peerID: MCPeerID) {
        guard let text = String(data: data, encoding: .utf8) else { return }
        DispatchQueue.main.async {
            let from = self.connected[peerID] ?? Self.parse(peerID).id
            self.notifyListeners("message", data: ["from": from, "data": text])
        }
    }

    public func session(_ session: MCSession, didReceiveCertificate certificate: [Any]?, fromPeer peerID: MCPeerID, certificateHandler: @escaping (Bool) -> Void) {
        certificateHandler(true)
    }

    public func session(_ session: MCSession, didReceive stream: InputStream, withName streamName: String, fromPeer peerID: MCPeerID) {}
    public func session(_ session: MCSession, didStartReceivingResourceWithName resourceName: String, fromPeer peerID: MCPeerID, with progress: Progress) {}
    public func session(_ session: MCSession, didFinishReceivingResourceWithName resourceName: String, fromPeer peerID: MCPeerID, at localURL: URL?, withError error: Error?) {}
}
