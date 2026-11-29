import Foundation

/// Loads presets bundled with the app.
///
/// Presets are shipped as JSON documents validated at build time by
/// `tools/preset-validator`. A malformed bundled preset is a programming error,
/// so it is reported as `DomainError.presetInvalid` rather than silently skipped.
struct BundledPresetRepository: PresetRepository {
    private let bundle: Bundle
    private let directoryName: String

    init(bundle: Bundle = .main, directoryName: String = "Presets") {
        self.bundle = bundle
        self.directoryName = directoryName
    }

    func presets() async throws -> [Preset] {
        let urls = bundle.urls(forResourcesWithExtension: "json", subdirectory: directoryName) ?? []

        let decoded = try urls.map { url -> Preset in
            let data: Data
            do {
                data = try Data(contentsOf: url)
            } catch {
                throw DomainError.resourceMissing(name: url.lastPathComponent)
            }
            return try Self.decode(data, sourceName: url.lastPathComponent)
        }

        return decoded.sorted { $0.name.localizedStandardCompare($1.name) == .orderedAscending }
    }

    func preset(id: String) async throws -> Preset? {
        try await presets().first { $0.id == id }
    }

    private static func decode(_ data: Data, sourceName: String) throws -> Preset {
        let decoder = JSONDecoder()
        do {
            let preset = try decoder.decode(Preset.self, from: data)
            guard preset.schemaVersion == 1 else {
                throw DomainError.presetInvalid(
                    id: preset.id,
                    reason: "unsupported schemaVersion \(preset.schemaVersion)"
                )
            }
            return preset
        } catch let error as DomainError {
            throw error
        } catch {
            throw DomainError.presetInvalid(id: sourceName, reason: error.localizedDescription)
        }
    }
}
