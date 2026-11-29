import Foundation

/// A LensLab photography preset.
///
/// Mirrors `packages/preset-schema/schema/preset.schema.json`. Field names are
/// identical to the JSON document; do not rename without bumping `schemaVersion`.
struct Preset: Codable, Sendable, Identifiable, Hashable {
    let schemaVersion: Int
    let id: String
    let name: String
    let description: String?
    let version: String
    let category: PresetCategory?
    let lut: LutReference?
    let adjustments: Adjustments
    let metadata: Metadata?

    struct LutReference: Codable, Sendable, Hashable {
        let file: String
        let strength: Double?
    }

    struct Metadata: Codable, Sendable, Hashable {
        let author: String?
        let createdAt: String?
    }
}

enum PresetCategory: String, Codable, Sendable, CaseIterable {
    case film
    case cinematic
    case vintage
    case monochrome
    case custom
}

/// Normalized adjustment values. Ranges are documented in
/// `packages/color-spec/parameters.md`.
struct Adjustments: Codable, Sendable, Hashable {
    var exposure: Double?
    var contrast: Double?
    var highlights: Double?
    var shadows: Double?
    var whites: Double?
    var blacks: Double?
    var temperature: Double?
    var tint: Double?
    var saturation: Double?
    var vibrance: Double?
    var clarity: Double?
    var grain: Double?
    var vignette: Double?

    static let neutral = Adjustments()
}
