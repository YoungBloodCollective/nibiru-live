// swift-tools-version: 5.9
import PackageDescription

let package = Package(
    name: "NibiruMultipeerMesh",
    platforms: [.iOS(.v16)],
    products: [
        .library(name: "NibiruMultipeerMesh", targets: ["MultipeerMeshPlugin"])
    ],
    dependencies: [
        .package(name: "capacitor-ios", path: "../../ios/App/CapApp-SPM/symlinks/capacitor-ios")
    ],
    targets: [
        .target(
            name: "MultipeerMeshPlugin",
            dependencies: [.product(name: "Capacitor", package: "capacitor-ios")],
            path: "ios/Sources/MultipeerMeshPlugin")
    ]
)
