import Foundation
import MultipeerConnectivity
import Network

setvbuf(stdout, nil, _IOLBF, 0)

final class Relay: NSObject, MCSessionDelegate, MCNearbyServiceAdvertiserDelegate, MCNearbyServiceBrowserDelegate {
    let serviceType = "nibiru-mesh"
    let storeAge: Double = 3 * 60 * 60 * 1000
    let env = ProcessInfo.processInfo.environment
    let myId: String
    let nick: String
    let me: MCPeerID
    let session: MCSession
    let advertiser: MCNearbyServiceAdvertiser
    let browser: MCNearbyServiceBrowser
    let lan: LanLink
    var mc: [MCPeerID: (id: String, name: String)] = [:]
    var names: [String: String] = [:]
    var discovered: [MCPeerID: (id: String, at: Date)] = [:]
    var pendingSince: [MCPeerID: Date] = [:]
    var seen: [String: Double] = [:]
    var store: [[String: Any]] = []
    var relayed = 0
    var ws: [String: NWConnection] = [:]
    var wsCount = 0
    var wsListener: NWListener?

    init(nick: String) {
        self.nick = nick
        myId = String(UUID().uuidString.replacingOccurrences(of: "-", with: "").prefix(12)).lowercased()
        me = MCPeerID(displayName: LanLink.serviceName(id: myId, nick: nick))
        session = MCSession(peer: me, securityIdentity: nil, encryptionPreference: .required)
        advertiser = MCNearbyServiceAdvertiser(peer: me, discoveryInfo: ["id": myId], serviceType: serviceType)
        browser = MCNearbyServiceBrowser(peer: me, serviceType: serviceType)
        lan = LanLink(myId: myId, nick: nick)
        super.init()
        session.delegate = self
        advertiser.delegate = self
        browser.delegate = self
        lan.onUp = { [weak self] id, name in self?.up(id, name, via: "WiFi") }
        lan.onDown = { [weak self] id in self?.down(id, via: "WiFi") }
        lan.onData = { [weak self] id, text in self?.handle(Data(text.utf8), from: id) }
        lan.onError = { [weak self] msg in self?.log(msg) }
    }

    var debug: Bool { env["NIBIRU_DEBUG"] != nil }
    var lanOnly: Bool { env["NIBIRU_LAN_ONLY"] != nil }

    func start() {
        if !lanOnly {
            advertiser.startAdvertisingPeer()
            browser.startBrowsingForPeers()
            Timer.scheduledTimer(withTimeInterval: 5, repeats: true) { [weak self] _ in self?.tick() }
        }
        lan.start()
        startWs()
        log("Releul a pornit (\(myId))\(lanOnly ? ", doar prin WiFi" : ""). Telefoanele cu Nibiru Live deschis se conectează singure.")
    }

    func dbg(_ s: String) { if debug { log("· \(s)") } }

    func log(_ s: String) {
        let f = DateFormatter()
        f.dateFormat = "HH:mm:ss"
        print("\(f.string(from: Date()))  \(s)")
    }

    func isUp(_ id: String) -> Bool { mc.values.contains { $0.id == id } || lan.conns[id] != nil || ws[id] != nil }

    func startWs() {
        let port = UInt16(env["NIBIRU_WS_PORT"] ?? "") ?? 7790
        let opts = NWProtocolWebSocket.Options()
        opts.autoReplyPing = true
        let params = NWParameters(tls: nil)
        params.defaultProtocolStack.applicationProtocols.insert(opts, at: 0)
        guard let nwPort = NWEndpoint.Port(rawValue: port), let l = try? NWListener(using: params, on: nwPort) else {
            log("WebSocket: nu pot asculta pe portul \(port)")
            return
        }
        l.newConnectionHandler = { [weak self] c in self?.wsAccept(c) }
        l.stateUpdateHandler = { [weak self] s in
            switch s {
            case .ready: self?.log("Pagina de admin se conectează la ws://localhost:\(port)")
            case .failed(let e): self?.log("WebSocket: portul \(port) nu merge (\(e))")
            default: break
            }
        }
        l.start(queue: .main)
        wsListener = l
    }

    func wsAccept(_ c: NWConnection) {
        wsCount += 1
        let id = "ws-\(wsCount)"
        c.stateUpdateHandler = { [weak self, weak c] s in
            guard let self = self, let c = c else { return }
            switch s {
            case .ready:
                self.ws[id] = c
                self.up(id, "Admin", via: "web")
                self.wsReceive(c, id: id)
            case .failed, .cancelled:
                guard self.ws.removeValue(forKey: id) != nil else { return }
                self.names.removeValue(forKey: id)
                self.log("- Admin s-a deconectat. Acum: \(self.list())")
            default:
                break
            }
        }
        c.start(queue: .main)
    }

    func wsReceive(_ c: NWConnection, id: String) {
        c.receiveMessage { [weak self, weak c] data, context, _, err in
            guard let self = self, let c = c else { return }
            guard err == nil else { c.cancel(); return }
            let meta = context?.protocolMetadata(definition: NWProtocolWebSocket.definition) as? NWProtocolWebSocket.Metadata
            if meta?.opcode == .close { c.cancel(); return }
            if meta?.opcode == .text, let data = data { self.handle(data, from: id) }
            self.wsReceive(c, id: id)
        }
    }

    func wsSend(_ data: Data, to id: String) {
        guard let c = ws[id] else { return }
        let meta = NWProtocolWebSocket.Metadata(opcode: .text)
        let context = NWConnection.ContentContext(identifier: "text", metadata: [meta])
        c.send(content: data, contentContext: context, isComplete: true, completion: .contentProcessed { [weak c] err in
            if err != nil { c?.cancel() }
        })
    }

    func list() -> String {
        names.isEmpty ? "niciun telefon" : names.values.sorted().joined(separator: ", ")
    }

    func up(_ id: String, _ name: String, via: String) {
        dbg("legătură \(via) cu \(name)")
        guard names[id] == nil else { return }
        names[id] = name
        log("+ \(name) conectat (\(via)). Acum: \(list())")
        flush(to: id)
    }

    func down(_ id: String, via: String) {
        dbg("legătură \(via) căzută cu \(names[id] ?? id)")
        guard !isUp(id), let name = names.removeValue(forKey: id) else { return }
        log("- \(name) a ieșit din rază. Acum: \(list())")
    }

    func tick() {
        for peer in discovered.keys { tryInvite(peer) }
    }

    func tryInvite(_ peer: MCPeerID) {
        guard mc[peer] == nil, let found = discovered[peer] else { return }
        if let since = pendingSince[peer], Date().timeIntervalSince(since) < 20 { return }
        guard myId < found.id || Date().timeIntervalSince(found.at) > 12 else { return }
        pendingSince[peer] = Date()
        dbg("invit \(LanLink.parse(peer.displayName).name)")
        browser.invitePeer(peer, to: session, withContext: nil, timeout: 15)
    }

    func now() -> Double { Date().timeIntervalSince1970 * 1000 }

    func remember(_ env: [String: Any], id: String, ts: Double) {
        seen[id] = ts
        if seen.count > 6000 {
            for (k, _) in seen.sorted(by: { $0.value < $1.value }).prefix(1500) { seen.removeValue(forKey: k) }
        }
        if env["k"] as? String == "loc" {
            store.removeAll { $0["k"] as? String == "loc" && $0["from"] as? String == env["from"] as? String && $0["ch"] as? String == env["ch"] as? String }
        }
        store.append(env)
        let cutoff = now() - storeAge
        store = Array(store.filter { (($0["ts"] as? Double) ?? 0) > cutoff }.suffix(400))
    }

    func send(_ env: [String: Any], to ids: [String]) {
        guard !ids.isEmpty, let data = try? JSONSerialization.data(withJSONObject: env), let text = String(data: data, encoding: .utf8) else { return }
        var viaDirect = Set<String>()
        for id in ids {
            if ws[id] != nil { wsSend(data, to: id) } else if lan.conns[id] != nil { lan.send(text, to: id) } else { viaDirect.insert(id) }
        }
        let peers = mc.filter { viaDirect.contains($0.value.id) }.map { $0.key }
        if !peers.isEmpty { try? session.send(data, toPeers: peers, with: .reliable) }
    }

    func handle(_ data: Data, from peerId: String) {
        guard var env = (try? JSONSerialization.jsonObject(with: data)) as? [String: Any],
              (env["v"] as? Int) == 1, let id = env["id"] as? String,
              let ts = env["ts"] as? Double, let ttl = env["ttl"] as? Int,
              seen[id] == nil, now() - ts <= storeAge else { return }
        env["hops"] = ((env["hops"] as? Int) ?? 0) + 1
        remember(env, id: id, ts: ts)
        guard ttl > 0 else { return }
        var out = env
        out["ttl"] = ttl - 1
        let targets = names.keys.filter { $0 != peerId && (ttl > 1 || ws[$0] != nil) }
        send(out, to: Array(targets))
        let kind = ["chat": "mesaj", "loc": "poziție", "ann": "anunț"][env["k"] as? String ?? ""] ?? "pachet"
        let via = names[peerId] ?? "?"
        let author = (env["nick"] as? String).flatMap { $0.isEmpty ? nil : $0 } ?? "anonim"
        let from = author == via ? author : "\(author), adus de \(via)"
        let phones = targets.filter { ws[$0] == nil }.count
        let admin = phones == targets.count ? "" : phones == 0 ? "doar la admin" : " și la admin"
        if targets.isEmpty {
            if ttl > 1 { log("\(kind) de la \(from) → păstrat pentru cine se conectează") }
        } else {
            relayed += 1
            log("\(kind) de la \(from) → trimis mai departe \(phones == 0 ? admin : "la \(phones) \(phones == 1 ? "telefon" : "telefoane")\(admin)") (total \(relayed))")
        }
    }

    func flush(to id: String) {
        let pending = store.compactMap { env -> [String: Any]? in
            guard let ttl = env["ttl"] as? Int, ttl > (ws[id] != nil ? 0 : 1) else { return nil }
            var out = env
            out["ttl"] = ttl - 1
            return out
        }
        for env in pending { send(env, to: [id]) }
        if !pending.isEmpty { log("am livrat \(pending.count) mesaje păstrate către \(names[id] ?? "?")") }
    }

    func browser(_ browser: MCNearbyServiceBrowser, foundPeer peerID: MCPeerID, withDiscoveryInfo info: [String: String]?) {
        DispatchQueue.main.async {
            guard peerID != self.me else { return }
            let theirId = info?["id"] ?? LanLink.parse(peerID.displayName).id
            self.dbg("găsit \(LanLink.parse(peerID.displayName).name) (\(theirId), eu \(self.myId))")
            if self.discovered[peerID] == nil { self.discovered[peerID] = (theirId, Date()) }
            self.tryInvite(peerID)
        }
    }

    func browser(_ browser: MCNearbyServiceBrowser, lostPeer peerID: MCPeerID) {
        DispatchQueue.main.async {
            self.dbg("pierdut \(LanLink.parse(peerID.displayName).name)")
            self.discovered.removeValue(forKey: peerID)
            self.pendingSince.removeValue(forKey: peerID)
        }
    }

    func browser(_ browser: MCNearbyServiceBrowser, didNotStartBrowsingForPeers error: Error) {
        DispatchQueue.main.async { self.log("Căutarea nu a pornit: \(error.localizedDescription)") }
    }

    func advertiser(_ advertiser: MCNearbyServiceAdvertiser, didReceiveInvitationFromPeer peerID: MCPeerID, withContext context: Data?, invitationHandler: @escaping (Bool, MCSession?) -> Void) {
        DispatchQueue.main.async {
            let ok = self.mc[peerID] == nil
            self.dbg("invitație de la \(LanLink.parse(peerID.displayName).name), accept=\(ok)")
            invitationHandler(ok, ok ? self.session : nil)
        }
    }

    func advertiser(_ advertiser: MCNearbyServiceAdvertiser, didNotStartAdvertisingPeer error: Error) {
        DispatchQueue.main.async { self.log("Vizibilitatea nu a pornit: \(error.localizedDescription)") }
    }

    func session(_ session: MCSession, peer peerID: MCPeerID, didChange state: MCSessionState) {
        DispatchQueue.main.async {
            let p = LanLink.parse(peerID.displayName)
            switch state {
            case .connected:
                self.pendingSince.removeValue(forKey: peerID)
                guard self.mc[peerID] == nil else { return }
                self.mc[peerID] = p
                self.up(p.id, p.name, via: "direct")
            case .notConnected:
                self.pendingSince.removeValue(forKey: peerID)
                guard self.mc.removeValue(forKey: peerID) != nil else { return }
                self.down(p.id, via: "direct")
                if var found = self.discovered[peerID] {
                    found.at = Date()
                    self.discovered[peerID] = found
                }
                DispatchQueue.main.asyncAfter(deadline: .now() + 1.5) { self.tryInvite(peerID) }
            default:
                break
            }
        }
    }

    func session(_ session: MCSession, didReceive data: Data, fromPeer peerID: MCPeerID) {
        DispatchQueue.main.async {
            let id = self.mc[peerID]?.id ?? LanLink.parse(peerID.displayName).id
            self.handle(data, from: id)
        }
    }

    func session(_ session: MCSession, didReceiveCertificate certificate: [Any]?, fromPeer peerID: MCPeerID, certificateHandler: @escaping (Bool) -> Void) {
        certificateHandler(true)
    }

    func session(_ session: MCSession, didReceive stream: InputStream, withName streamName: String, fromPeer peerID: MCPeerID) {}
    func session(_ session: MCSession, didStartReceivingResourceWithName resourceName: String, fromPeer peerID: MCPeerID, with progress: Progress) {}
    func session(_ session: MCSession, didFinishReceivingResourceWithName resourceName: String, fromPeer peerID: MCPeerID, at localURL: URL?, withError error: Error?) {}
}

let nick = CommandLine.arguments.count > 1 ? CommandLine.arguments[1] : "Releu laptop"
let relay = Relay(nick: String(nick.prefix(24)))
relay.start()
RunLoop.main.run()
