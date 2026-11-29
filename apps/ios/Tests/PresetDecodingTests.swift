import XCTest

@testable import LensLab

final class PresetDecodingTests: XCTestCase {
    func testBundledPresetsDecodeAndValidate() async throws {
        let repository = BundledPresetRepository()
        let presets = try await repository.presets()

        XCTAssertFalse(presets.isEmpty, "expected at least one bundled preset")
        for preset in presets {
            XCTAssertEqual(preset.schemaVersion, 1)
            XCTAssertFalse(preset.id.isEmpty)
            XCTAssertFalse(preset.name.isEmpty)
        }
    }

    func testUnknownPresetReturnsNil() async throws {
        let repository = BundledPresetRepository()

        let preset = try await repository.preset(id: "no-such-preset")

        XCTAssertNil(preset)
    }
}
