import Foundation

/// Read access to the preset catalog.
///
/// Implementations live in `Data/`. Views and view models depend on this
/// protocol only, so the source of presets (bundle, remote, user library) is
/// an implementation detail.
protocol PresetRepository: Sendable {
    /// All available presets, ordered by name.
    func presets() async throws -> [Preset]

    /// Looks up one preset by its stable identifier.
    func preset(id: String) async throws -> Preset?
}
