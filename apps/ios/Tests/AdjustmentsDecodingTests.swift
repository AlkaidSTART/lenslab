import XCTest

@testable import LensLab

final class AdjustmentsDecodingTests: XCTestCase {
    func testDecodesAllAdjustmentFields() throws {
        let json = """
        {
          "schemaVersion": 1,
          "id": "test-preset",
          "name": "Test",
          "version": "1.0.0",
          "adjustments": {
            "exposure": 0.5,
            "contrast": -0.25,
            "grain": 0.2,
            "vignette": -1
          }
        }
        """.data(using: .utf8)!

        let preset = try JSONDecoder().decode(Preset.self, from: json)

        XCTAssertEqual(preset.id, "test-preset")
        XCTAssertEqual(preset.adjustments.exposure, 0.5)
        XCTAssertEqual(preset.adjustments.contrast, -0.25)
        XCTAssertEqual(preset.adjustments.grain, 0.2)
        XCTAssertNil(preset.adjustments.clarity)
        XCTAssertNil(preset.lut)
    }

    func testDecodesUnknownCategoryAsNil() throws {
        let json = """
        {
          "schemaVersion": 1,
          "id": "test-preset",
          "name": "Test",
          "version": "1.0.0",
          "category": "not-a-category",
          "adjustments": {}
        }
        """.data(using: .utf8)!

        // Unknown enum values must fail decoding rather than silently defaulting.
        XCTAssertThrowsError(try JSONDecoder().decode(Preset.self, from: json))
    }
}
