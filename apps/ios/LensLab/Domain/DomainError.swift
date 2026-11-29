import Foundation

/// Errors surfaced across the app. Views render `localizedDescription`; no
/// AVFoundation, Metal, or file-system error escapes a repository untyped.
enum DomainError: Error, Equatable {
    case notAuthorized
    case cameraUnavailable
    case configurationFailed(String)
    case captureFailed(String)
    case presetInvalid(id: String, reason: String)
    case lutInvalid(name: String, reason: String)
    case resourceMissing(name: String)
    case metalUnavailable
    case unsupported(String)
}

extension DomainError: LocalizedError {
    var errorDescription: String? {
        switch self {
        case .notAuthorized:
            return "Camera access is not authorized."
        case .cameraUnavailable:
            return "No camera is available on this device."
        case let .configurationFailed(reason):
            return "The camera could not be configured: \(reason)"
        case let .captureFailed(reason):
            return "The photo could not be captured: \(reason)"
        case let .presetInvalid(id, reason):
            return "Preset \(id) is invalid: \(reason)"
        case let .lutInvalid(name, reason):
            return "LUT \(name) is invalid: \(reason)"
        case let .resourceMissing(name):
            return "Missing bundled resource: \(name)"
        case .metalUnavailable:
            return "Metal is unavailable on this device."
        case let .unsupported(feature):
            return "\(feature) is not supported."
        }
    }
}
