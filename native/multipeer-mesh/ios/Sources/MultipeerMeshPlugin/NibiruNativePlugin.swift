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
    weak var plugin: NibiruNativePlugin?

    private override init() {
        super.init()
        state = Self.read()
        manager.delegate = self
    }

    public func boot() {
        UNUserNotificationCenter.current().delegate = self
        if !enabled { for r in manager.monitoredRegions { manager.stopMonitoring(for: r) } }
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
    }

    func setOffers(_ offers: [[String: Any]]) {
        state["offers"] = offers
        save()
    }

    func drain() -> [String: Any] {
        let events = state["events"] as? [[String: Any]] ?? []
        let open = state["open"] as? String
        state["events"] = []
        state["open"] = nil
        save()
        var out: [String: Any] = ["events": events]
        if let open = open { out["open"] = open }
        return out
    }

    private func monitor() {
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

    public func locationManager(_ manager: CLLocationManager, didEnterRegion region: CLRegion) { record(region.identifier, "enter") }
    public func locationManager(_ manager: CLLocationManager, didExitRegion region: CLRegion) { record(region.identifier, "exit") }

    private func record(_ zone: String, _ kind: String) {
        guard enabled else { return }
        let at = Date().timeIntervalSince1970 * 1000
        var events = state["events"] as? [[String: Any]] ?? []
        events.append(["zone": zone, "kind": kind, "at": at])
        state["events"] = Array(events.suffix(200))
        if kind == "enter" { notify(zone: zone, at: at) }
        save()
        plugin?.emit("zone", ["zone": zone, "kind": kind, "at": at])
    }

    private func notify(zone: String, at: Double) {
        guard UIApplication.shared.applicationState != .active else { return }
        var told = state["told"] as? [String] ?? []
        let offers = (state["offers"] as? [[String: Any]] ?? []).filter { o in
            guard o["zone"] as? String == zone, let id = o["id"] as? String, !told.contains(id) else { return false }
            let until = o["until"] as? Double ?? 0
            return until == 0 || until > at
        }
        guard let o = offers.first, let id = o["id"] as? String else { return }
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
        if let id = response.notification.request.content.userInfo["offer"] as? String {
            state["open"] = id
            save()
            plugin?.emit("open", ["offer": id])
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
        CAPPluginMethod(name: "drain", returnType: CAPPluginReturnPromise)
    ]

    public override func load() {
        DispatchQueue.main.async {
            ZoneWatch.shared.plugin = self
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

    @objc func drain(_ call: CAPPluginCall) {
        DispatchQueue.main.async { call.resolve(ZoneWatch.shared.drain()) }
    }
}
