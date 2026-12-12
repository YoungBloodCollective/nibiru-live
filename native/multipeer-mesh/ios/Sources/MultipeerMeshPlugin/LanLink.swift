import Foundation
import Network

final class LanLink {
    static let serviceType = "_nibiru-lan._tcp"
    let myId: String
    let nick: String
    var onUp: (String, String) -> Void = { _, _ in }
    var onDown: (String) -> Void = { _ in }
    var onData: (String, String) -> Void = { _, _ in }
    var onError: (String) -> Void = { _ in }
    private(set) var conns: [String: NWConnection] = [:]
    private var names: [String: String] = [:]
    private var listener: NWListener?
    private var browser: NWBrowser?
    private var endpoints: [String: NWEndpoint] = [:]
    private var seenAt: [String: Date] = [:]
    private var dialing: [String: Date] = [:]
    private var pending: [ObjectIdentifier: (conn: NWConnection, since: Date, outgoing: Bool)] = [:]
    private var outgoing: Set<ObjectIdentifier> = []
    private var timer: Timer?

    init(myId: String, nick: String) {
        self.myId = myId
        self.nick = nick
    }

    private static func params() -> NWParameters {
        let tcp = NWProtocolTCP.Options()
        tcp.noDelay = true
        tcp.enableKeepalive = true
        tcp.keepaliveIdle = 3
        tcp.keepaliveInterval = 1
        tcp.keepaliveCount = 3
        tcp.connectionTimeout = 5
        let p = NWParameters(tls: nil, tcp: tcp)
        p.includePeerToPeer = false
        return p
    }

    static func serviceName(id: String, nick: String) -> String {
        var name = "\(id)|\(nick)"
        while name.utf8.count > 63 { name.removeLast() }
        return name
    }

    static func parse(_ name: String) -> (id: String, name: String) {
        let parts = name.split(separator: "|", maxSplits: 1).map(String.init)
        return (parts.first ?? name, parts.count > 1 ? parts[1] : name)
    }

    func start() {
        do {
            let l = try NWListener(using: Self.params())
            l.service = NWListener.Service(name: Self.serviceName(id: myId, nick: nick), type: Self.serviceType)
            l.newConnectionHandler = { [weak self] c in self?.setup(c, outgoing: false) }
            l.stateUpdateHandler = { [weak self] s in
                if case .failed(let e) = s { self?.onError("WiFi: \(e)") }
            }
            l.start(queue: .main)
            listener = l
        } catch {
            onError("WiFi: \(error.localizedDescription)")
        }
        let b = NWBrowser(for: .bonjour(type: Self.serviceType, domain: nil), using: Self.params())
        b.browseResultsChangedHandler = { [weak self] results, _ in self?.update(results) }
        b.stateUpdateHandler = { [weak self] s in
            if case .failed(let e) = s { self?.onError("WiFi: \(e)") }
        }
        b.start(queue: .main)
        browser = b
        timer = Timer.scheduledTimer(withTimeInterval: 2, repeats: true) { [weak self] _ in self?.tick() }
    }

    func stop() {
        timer?.invalidate()
        timer = nil
        listener?.cancel()
        browser?.cancel()
        listener = nil
        browser = nil
        let all = Array(conns.values) + pending.values.map { $0.conn }
        conns.removeAll()
        pending.removeAll()
        names.removeAll()
        endpoints.removeAll()
        for c in all { c.cancel() }
    }

    func send(_ text: String, to id: String) {
        guard let c = conns[id] else { return }
        frame(c, "D" + text)
    }

    private func update(_ results: Set<NWBrowser.Result>) {
        var fresh: [String: NWEndpoint] = [:]
        for r in results {
            guard case let .service(name, _, _, _) = r.endpoint else { continue }
            let id = Self.parse(name).id
            if id == myId { continue }
            fresh[id] = r.endpoint
            if seenAt[id] == nil { seenAt[id] = Date() }
        }
        endpoints = fresh
        seenAt = seenAt.filter { fresh[$0.key] != nil }
        tick()
    }

    private func tick() {
        let now = Date()
        for (key, p) in pending where now.timeIntervalSince(p.since) > 6 {
            pending.removeValue(forKey: key)
            p.conn.cancel()
        }
        for (id, ep) in endpoints where conns[id] == nil {
            if let d = dialing[id], now.timeIntervalSince(d) < 4 { continue }
            guard myId < id || now.timeIntervalSince(seenAt[id] ?? now) > 5 else { continue }
            dialing[id] = now
            setup(NWConnection(to: ep, using: Self.params()), outgoing: true)
        }
    }

    private func setup(_ c: NWConnection, outgoing out: Bool) {
        let key = ObjectIdentifier(c)
        pending[key] = (c, Date(), out)
        if out { outgoing.insert(key) }
        c.stateUpdateHandler = { [weak self, weak c] s in
            guard let self = self, let c = c else { return }
            switch s {
            case .ready:
                self.frame(c, "H" + Self.serviceName(id: self.myId, nick: self.nick))
                self.receive(c)
            case .failed, .cancelled:
                self.dropped(c)
            default:
                break
            }
        }
        c.start(queue: .main)
    }

    private func dropped(_ c: NWConnection) {
        let key = ObjectIdentifier(c)
        pending.removeValue(forKey: key)
        outgoing.remove(key)
        guard let id = conns.first(where: { $0.value === c })?.key else { return }
        conns.removeValue(forKey: id)
        dialing.removeValue(forKey: id)
        onDown(id)
    }

    private func frame(_ c: NWConnection, _ text: String) {
        let body = Data(text.utf8)
        var len = UInt32(body.count).bigEndian
        var data = Data(bytes: &len, count: 4)
        data.append(body)
        c.send(content: data, completion: .contentProcessed { [weak c] err in
            if err != nil { c?.cancel() }
        })
    }

    private func receive(_ c: NWConnection) {
        c.receive(minimumIncompleteLength: 4, maximumLength: 4) { [weak self, weak c] head, _, _, err in
            guard let self = self, let c = c else { return }
            guard err == nil, let head = head, head.count == 4 else { c.cancel(); return }
            let b = [UInt8](head)
            let len = Int(b[0]) << 24 | Int(b[1]) << 16 | Int(b[2]) << 8 | Int(b[3])
            guard len > 0, len < 4_000_000 else { c.cancel(); return }
            c.receive(minimumIncompleteLength: len, maximumLength: len) { [weak self, weak c] body, _, _, err in
                guard let self = self, let c = c else { return }
                guard err == nil, let body = body, body.count == len, let text = String(data: body, encoding: .utf8) else { c.cancel(); return }
                self.handle(c, text)
                self.receive(c)
            }
        }
    }

    private func handle(_ c: NWConnection, _ text: String) {
        if text.hasPrefix("H") {
            let peer = Self.parse(String(text.dropFirst()))
            let key = ObjectIdentifier(c)
            guard peer.id != myId, pending.removeValue(forKey: key) != nil else { return }
            if let existing = conns[peer.id], existing !== c {
                let preferNew = outgoing.contains(key) == (myId < peer.id)
                if !preferNew {
                    outgoing.remove(key)
                    c.cancel()
                    return
                }
                conns[peer.id] = c
                names[peer.id] = peer.name
                outgoing.remove(ObjectIdentifier(existing))
                existing.stateUpdateHandler = nil
                existing.cancel()
                return
            }
            conns[peer.id] = c
            names[peer.id] = peer.name
            dialing.removeValue(forKey: peer.id)
            onUp(peer.id, peer.name)
        } else if text.hasPrefix("D"), let id = conns.first(where: { $0.value === c })?.key {
            onData(id, String(text.dropFirst()))
        }
    }
}
