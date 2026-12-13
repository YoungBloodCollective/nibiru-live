import Foundation
import UIKit
import Capacitor
import CoreLocation
import UserNotifications

public final class ZoneWatch: NSObject, CLLocationManagerDelegate, UNUserNotificationCenterDelegate {
    public static let shared = ZoneWatch()
    private let manager = CLLocationManager()
    private var state: [String: Any] = [:]
    private var authWaiters: [(String) -> Void] = []
    private var watchTask: Task<Void, Never>?
    private static let monitorName = "NibiruZones"
    private var monitorRef: Any?
    private var sessionRef: Any?
    private var creating: Task<Any, Never>?

    @available(iOS 17.0, *)
    @MainActor private func sharedMonitor() async -> CLMonitor {
        if let m = monitorRef as? CLMonitor { return m }
        if let c = creating { return await c.value as! CLMonitor }
        let c = Task { @MainActor () -> Any in await CLMonitor(Self.monitorName) }
        creating = c
        let m = await c.value as! CLMonitor
        monitorRef = m
        creating = nil
        return m
    }
    weak var plugin: NibiruNativePlugin?

    private override init() {
        super.init()
        state = Self.read()
        manager.delegate = self
    }

    public func boot() {
        UNUserNotificationCenter.current().delegate = self
        if !enabled { for r in manager.monitoredRegions { manager.stopMonitoring(for: r) } }
        else if manager.authorizationStatus == .authorizedAlways {
            if #available(iOS 17.0, *) { watch(reset: false) } else if manager.monitoredRegions.isEmpty { monitor() }
        }
    }

    var enabled: Bool { state["on"] as? Bool ?? false }

    var auth: String {
        switch manager.authorizationStatus {
        case .authorizedAlways: return "always"
        case .authorizedWhenInUse: return "whenInUse"
        case .denied, .restricted: return "denied"
        default: return "notDetermined"
        }
    }

    func enable(zones: [[String: Any]], done: @escaping (String) -> Void) {
        state["on"] = true
        state["zones"] = zones
        save()
        UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .sound]) { _, _ in }
        if manager.authorizationStatus == .authorizedAlways { monitor(); done(auth); return }
        authWaiters.append(done)
        manager.requestAlwaysAuthorization()
        DispatchQueue.main.asyncAfter(deadline: .now() + 25) { [weak self] in self?.finishAuth() }
    }

    func disable() {
        state = [:]
        save()
        for r in manager.monitoredRegions { manager.stopMonitoring(for: r) }
        watchTask?.cancel()
        watchTask = nil
        sessionRef = nil
        if #available(iOS 17.0, *) {
            Task { @MainActor in
                let m = await self.sharedMonitor()
                for id in await m.identifiers { await m.remove(id) }
            }
        }
    }

    @available(iOS 17.0, *)
    private func watch(reset: Bool) {
        let zones = state["zones"] as? [[String: Any]] ?? []
        if #available(iOS 18.0, *), sessionRef == nil { sessionRef = CLServiceSession(authorization: .always) }
        Task { @MainActor [weak self] in
            guard let self = self else { return }
            let m = await self.sharedMonitor()
            let existing = await m.identifiers
            if reset || existing.isEmpty {
                for id in existing { await m.remove(id) }
                for z in zones {
                    guard let id = z["id"] as? String, let lat = z["lat"] as? Double, let lon = z["lon"] as? Double else { continue }
                    let cond = CLMonitor.CircularGeographicCondition(center: CLLocationCoordinate2D(latitude: lat, longitude: lon), radius: max(z["r"] as? Double ?? 120, 100))
                    await m.add(cond, identifier: id, assuming: .unsatisfied)
                }
            }
            await self.syncOfferConditions(m)
            self.listen(m)
        }
    }

    @available(iOS 17.0, *)
    @MainActor private func listen(_ m: CLMonitor) {
        guard watchTask == nil else { return }
        watchTask = Task { @MainActor [weak self] in
            do {
                for try await e in await m.events {
                    switch e.state {
                    case .satisfied: self?.record(e.identifier, "enter", at: e.date)
                    case .unsatisfied: self?.record(e.identifier, "exit", at: e.date)
                    default: break
                    }
                }
            } catch {}
            self?.watchTask = nil
        }
    }

    func setOffers(_ offers: [[String: Any]]) {
        state["offers"] = offers
        save()
        guard enabled, manager.authorizationStatus == .authorizedAlways else { return }
        if #available(iOS 17.0, *) {
            Task { @MainActor [weak self] in
                guard let self = self else { return }
                await self.syncOfferConditions(await self.sharedMonitor())
            }
        } else { syncOfferRegions() }
    }

    private static let offerPrefix = "offer:"

    private var radiusOffers: [String: (CLLocationCoordinate2D, Double)] {
        let told = state["told"] as? [String] ?? []
        var out: [String: (CLLocationCoordinate2D, Double)] = [:]
        for o in state["offers"] as? [[String: Any]] ?? [] {
            guard o["kind"] as? String == "radius", let id = o["id"] as? String, !told.contains(id), let lat = o["lat"] as? Double, let lon = o["lon"] as? Double else { continue }
            out[Self.offerPrefix + id] = (CLLocationCoordinate2D(latitude: lat, longitude: lon), max(o["r"] as? Double ?? 100, 100))
        }
        return out
    }

    @available(iOS 17.0, *)
    @MainActor private func syncOfferConditions(_ m: CLMonitor) async {
        let want = radiusOffers
        let have = await m.identifiers.filter { $0.hasPrefix(Self.offerPrefix) }
        for id in have where want[id] == nil { await m.remove(id) }
        for (id, (center, r)) in want where !have.contains(id) {
            await m.add(CLMonitor.CircularGeographicCondition(center: center, radius: r), identifier: id, assuming: .unsatisfied)
        }
    }

    private func syncOfferRegions() {
        guard CLLocationManager.isMonitoringAvailable(for: CLCircularRegion.self) else { return }
        let want = radiusOffers
        for r in manager.monitoredRegions where r.identifier.hasPrefix(Self.offerPrefix) && want[r.identifier] == nil { manager.stopMonitoring(for: r) }
        let have = Set(manager.monitoredRegions.map { $0.identifier })
        for (id, (center, r)) in want where !have.contains(id) {
            let region = CLCircularRegion(center: center, radius: min(r, manager.maximumRegionMonitoringDistance), identifier: id)
            region.notifyOnEntry = true
            region.notifyOnExit = false
            manager.startMonitoring(for: region)
        }
    }

    func drain() -> [String: Any] {
        let events = state["events"] as? [[String: Any]] ?? []
        let open = state["open"] as? String
        let chat = state["chat"] as? [String: String]
        state["events"] = []
        state["open"] = nil
        state["chat"] = nil
        save()
        var out: [String: Any] = ["events": events]
        if let open = open { out["open"] = open }
        if let chat = chat { out["chat"] = chat }
        return out
    }

    private func monitor() {
        guard enabled else { return }
        if #available(iOS 17.0, *) { watch(reset: true); return }
        guard enabled, CLLocationManager.isMonitoringAvailable(for: CLCircularRegion.self) else { return }
        for r in manager.monitoredRegions { manager.stopMonitoring(for: r) }
        for z in state["zones"] as? [[String: Any]] ?? [] {
            guard let id = z["id"] as? String, let lat = z["lat"] as? Double, let lon = z["lon"] as? Double else { continue }
            let radius = min(max(z["r"] as? Double ?? 120, 100), manager.maximumRegionMonitoringDistance)
            let region = CLCircularRegion(center: CLLocationCoordinate2D(latitude: lat, longitude: lon), radius: radius, identifier: id)
            region.notifyOnEntry = true
            region.notifyOnExit = true
            manager.startMonitoring(for: region)
        }
        syncOfferRegions()
    }

    private func finishAuth() {
        let waiters = authWaiters
        authWaiters = []
        for w in waiters { w(auth) }
    }

    public func locationManagerDidChangeAuthorization(_ manager: CLLocationManager) {
        if manager.authorizationStatus == .authorizedAlways { monitor() }
        if manager.authorizationStatus != .notDetermined { finishAuth() }
    }

    public func locationManager(_ manager: CLLocationManager, didEnterRegion region: CLRegion) { record(region.identifier, "enter", at: Date()) }
    public func locationManager(_ manager: CLLocationManager, didExitRegion region: CLRegion) { record(region.identifier, "exit", at: Date()) }

    private func record(_ zone: String, _ kind: String, at date: Date) {
        guard enabled else { return }
        if zone.hasPrefix(Self.offerPrefix) {
            if kind == "enter" { notifyOffer(String(zone.dropFirst(Self.offerPrefix.count)), at: date.timeIntervalSince1970 * 1000) }
            return
        }
        let at = date.timeIntervalSince1970 * 1000
        var events = state["events"] as? [[String: Any]] ?? []
        events.append(["zone": zone, "kind": kind, "at": at])
        state["events"] = Array(events.suffix(200))
        if kind == "enter" { notify(zone: zone, at: at) }
        save()
        plugin?.emit("zone", ["zone": zone, "kind": kind, "at": at])
    }

    private func live(_ o: [String: Any], at: Double) -> Bool {
        guard let id = o["id"] as? String, !(state["told"] as? [String] ?? []).contains(id) else { return false }
        let until = o["until"] as? Double ?? 0
        return until == 0 || until > at
    }

    private func notify(zone: String, at: Double) {
        let offers = (state["offers"] as? [[String: Any]] ?? []).filter { live($0, at: at) }
        let here = offers.first { o in
            let kind = o["kind"] as? String ?? "zone"
            return kind == "zone" && o["zone"] as? String == zone
        }
        if let o = here ?? offers.first(where: { $0["kind"] as? String == "all" }) { post(o) }
    }

    private func notifyOffer(_ id: String, at: Double) {
        guard let o = (state["offers"] as? [[String: Any]] ?? []).first(where: { $0["id"] as? String == id }), live(o, at: at) else { return }
        post(o)
        save()
        if #available(iOS 17.0, *) {
            Task { @MainActor [weak self] in
                guard let self = self else { return }
                await self.syncOfferConditions(await self.sharedMonitor())
            }
        } else { syncOfferRegions() }
    }

    private func post(_ o: [String: Any]) {
        guard UIApplication.shared.applicationState != .active, let id = o["id"] as? String else { return }
        var told = state["told"] as? [String] ?? []
        told.append(id)
        state["told"] = Array(told.suffix(100))
        let content = UNMutableNotificationContent()
        content.title = o["title"] as? String ?? "Nibiru"
        content.body = o["body"] as? String ?? ""
        content.sound = .default
        content.userInfo = ["offer": id]
        UNUserNotificationCenter.current().add(UNNotificationRequest(identifier: "offer-\(id)", content: content, trigger: nil))
    }

    public func userNotificationCenter(_ center: UNUserNotificationCenter, didReceive response: UNNotificationResponse, withCompletionHandler completionHandler: @escaping () -> Void) {
        let info = response.notification.request.content.userInfo
        if let id = info["offer"] as? String {
            state["open"] = id
            save()
            plugin?.emit("open", ["offer": id])
        } else if let ch = info["ch"] as? String {
            state["chat"] = ["ch": ch, "from": info["from"] as? String ?? ""]
            save()
            plugin?.emit("open", ["chat": ch])
        }
        completionHandler()
    }

    public func userNotificationCenter(_ center: UNUserNotificationCenter, willPresent notification: UNNotification, withCompletionHandler completionHandler: @escaping (UNNotificationPresentationOptions) -> Void) {
        completionHandler([])
    }

    private static var file: URL {
        let dir = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
        try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        return dir.appendingPathComponent("nibiru-zones.json")
    }

    private static func read() -> [String: Any] {
        guard let data = try? Data(contentsOf: file), let obj = try? JSONSerialization.jsonObject(with: data) as? [String: Any] else { return [:] }
        return obj
    }

    private func save() {
        guard let data = try? JSONSerialization.data(withJSONObject: state) else { return }
        try? data.write(to: Self.file, options: [.atomic, .completeFileProtectionUntilFirstUserAuthentication])
    }
}

final class PositionWatch: NSObject, CLLocationManagerDelegate {
    static let shared = PositionWatch()
    private let manager = CLLocationManager()
    private var once: [CAPPluginCall] = []
    private var watching = false
    weak var plugin: NibiruNativePlugin?

    private override init() {
        super.init()
        manager.delegate = self
        manager.desiredAccuracy = kCLLocationAccuracyBest
        manager.activityType = .fitness
    }

    private var denied: Bool { [.denied, .restricted].contains(manager.authorizationStatus) }

    func start() {
        watching = true
        if manager.authorizationStatus == .notDetermined { manager.requestWhenInUseAuthorization() }
        manager.startUpdatingLocation()
    }

    func stop() {
        watching = false
        manager.stopUpdatingLocation()
    }

    func current(_ call: CAPPluginCall) {
        if denied { call.reject("denied", "1"); return }
        once.append(call)
        if manager.authorizationStatus == .notDetermined { manager.requestWhenInUseAuthorization() } else { manager.requestLocation() }
        DispatchQueue.main.asyncAfter(deadline: .now() + 12) { [weak self] in
            guard let self = self, let i = self.once.firstIndex(where: { $0 === call }) else { return }
            self.once.remove(at: i)
            call.reject("timeout", "3")
        }
    }

    static func json(_ l: CLLocation) -> [String: Any] {
        ["lat": l.coordinate.latitude, "lon": l.coordinate.longitude, "acc": l.horizontalAccuracy, "ts": l.timestamp.timeIntervalSince1970 * 1000]
    }

    func locationManagerDidChangeAuthorization(_ manager: CLLocationManager) {
        if denied {
            let calls = once
            once = []
            for c in calls { c.reject("denied", "1") }
            plugin?.emit("geoError", ["code": 1])
            return
        }
        guard manager.authorizationStatus != .notDetermined else { return }
        if !once.isEmpty { manager.requestLocation() }
        if watching { manager.startUpdatingLocation() }
    }

    func locationManager(_ manager: CLLocationManager, didUpdateLocations locations: [CLLocation]) {
        guard let l = locations.last, l.horizontalAccuracy >= 0 else { return }
        let data = Self.json(l)
        let calls = once
        once = []
        for c in calls { c.resolve(data) }
        if watching { plugin?.emit("position", data) }
    }

    func locationManager(_ manager: CLLocationManager, didFailWithError error: Error) {
        if (error as? CLError)?.code == .locationUnknown { return }
        let calls = once
        once = []
        for c in calls { c.reject(error.localizedDescription, "2") }
    }
}

public final class PushHub {
    public static let shared = PushHub()
    private var waiters: [(String?) -> Void] = []
    private var token: String?

    public func didRegister(_ data: Data) {
        token = data.map { String(format: "%02x", $0) }.joined()
        finish()
    }

    public func didFail() { finish() }

    func register(_ done: @escaping (String?) -> Void) {
        waiters.append(done)
        UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .sound]) { ok, _ in
            DispatchQueue.main.async {
                guard ok else { self.finish(); return }
                UIApplication.shared.registerForRemoteNotifications()
                DispatchQueue.main.asyncAfter(deadline: .now() + 12) { self.finish() }
            }
        }
    }

    private func finish() {
        let w = waiters
        waiters = []
        for f in w { f(token) }
    }
}

@objc(NibiruNativePlugin)
public class NibiruNativePlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "NibiruNativePlugin"
    public let jsName = "NibiruNative"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "haptic", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "zonesStatus", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "zonesEnable", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "zonesDisable", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setOffers", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "drain", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "pushRegister", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "geoStart", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "geoStop", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "geoCurrent", returnType: CAPPluginReturnPromise)
    ]

    public override func load() {
        DispatchQueue.main.async {
            ZoneWatch.shared.plugin = self
            PositionWatch.shared.plugin = self
            ZoneWatch.shared.boot()
        }
    }

    func emit(_ event: String, _ data: [String: Any]) { notifyListeners(event, data: data) }

    @objc func haptic(_ call: CAPPluginCall) {
        let kind = call.getString("kind") ?? "light"
        DispatchQueue.main.async {
            switch kind {
            case "success": UINotificationFeedbackGenerator().notificationOccurred(.success)
            case "warning": UINotificationFeedbackGenerator().notificationOccurred(.warning)
            case "medium": UIImpactFeedbackGenerator(style: .medium).impactOccurred()
            default: UISelectionFeedbackGenerator().selectionChanged()
            }
            call.resolve()
        }
    }

    @objc func zonesStatus(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            UNUserNotificationCenter.current().getNotificationSettings { s in
                let notif = s.authorizationStatus == .authorized || s.authorizationStatus == .provisional ? "granted" : s.authorizationStatus == .denied ? "denied" : "notDetermined"
                DispatchQueue.main.async { call.resolve(["on": ZoneWatch.shared.enabled, "auth": ZoneWatch.shared.auth, "notif": notif]) }
            }
        }
    }

    @objc func zonesEnable(_ call: CAPPluginCall) {
        let zones = call.getArray("zones", [String: Any].self) ?? []
        DispatchQueue.main.async { ZoneWatch.shared.enable(zones: zones) { auth in call.resolve(["auth": auth]) } }
    }

    @objc func zonesDisable(_ call: CAPPluginCall) {
        DispatchQueue.main.async { ZoneWatch.shared.disable(); call.resolve() }
    }

    @objc func setOffers(_ call: CAPPluginCall) {
        let offers = call.getArray("offers", [String: Any].self) ?? []
        DispatchQueue.main.async { ZoneWatch.shared.setOffers(offers); call.resolve() }
    }

    @objc func geoStart(_ call: CAPPluginCall) {
        DispatchQueue.main.async { PositionWatch.shared.start(); call.resolve() }
    }

    @objc func geoStop(_ call: CAPPluginCall) {
        DispatchQueue.main.async { PositionWatch.shared.stop(); call.resolve() }
    }

    @objc func geoCurrent(_ call: CAPPluginCall) {
        DispatchQueue.main.async { PositionWatch.shared.current(call) }
    }

    @objc func drain(_ call: CAPPluginCall) {
        DispatchQueue.main.async { call.resolve(ZoneWatch.shared.drain()) }
    }

    @objc func pushRegister(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            PushHub.shared.register { token in
                var out: [String: Any] = ["topic": Bundle.main.bundleIdentifier ?? ""]
                #if DEBUG
                out["sandbox"] = true
                #else
                out["sandbox"] = false
                #endif
                if let token = token { out["token"] = token }
                call.resolve(out)
            }
        }
    }
}
