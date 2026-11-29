package com.lenslab.data

import com.lenslab.domain.DomainError
import com.lenslab.domain.Preset
import kotlinx.coroutines.test.runTest
import kotlinx.serialization.SerializationException
import kotlinx.serialization.json.Json
import org.junit.Test
import kotlin.test.assertEquals
import kotlin.test.assertFailsWith
import kotlin.test.assertNotNull
import kotlin.test.assertNull

class AssetPresetRepositoryTest {

    private val validPresetJson = """
        {
          "schemaVersion": 1,
          "id": "test-preset",
          "name": "Test",
          "version": "1.0.0",
          "category": "film",
          "lut": { "file": "film/test.cube", "strength": 0.8 },
          "adjustments": { "exposure": 0.5, "vignette": -1 }
        }
    """.trimIndent()

    @Test
    fun `decodes a valid preset`() {
        val preset = Json.decodeFromString(Preset.serializer(), validPresetJson)

        assertEquals("test-preset", preset.id)
        assertEquals(0.5, preset.adjustments.exposure)
        assertNull(preset.adjustments.clarity)
        assertNotNull(preset.lut)
        assertEquals("film/test.cube", preset.lut.file)
    }

    @Test
    fun `rejects an unknown enum value instead of defaulting`() {
        val bad = validPresetJson.replace("\"film\"", "\"not-a-category\"")

        assertFailsWith<SerializationException> {
            Json.decodeFromString(Preset.serializer(), bad)
        }
    }

    @Test
    fun `rejects unknown fields because the schema is strict`() {
        val bad = validPresetJson.replace("\"version\"", "\"unexpected\": true,\n  \"version\"")

        assertFailsWith<SerializationException> {
            Json.decodeFromString(Preset.serializer(), bad)
        }
    }

    @Test
    fun `reports malformed bundled JSON as PresetInvalid`() = runTest {
        val source = FakePresetAssetSource(mapOf("presets/broken.json" to "{ not json"))

        val error = assertFailsWith<DomainError.PresetInvalid> {
            AssetPresetRepository(source).presets()
        }

        assertEquals("broken.json", error.id)
    }

    @Test
    fun `reports an unsupported schema version`() = runTest {
        val source = FakePresetAssetSource(
            mapOf(
                "presets/future.json" to
                    validPresetJson.replace("\"schemaVersion\": 1", "\"schemaVersion\": 2"),
            ),
        )

        val error = assertFailsWith<DomainError.PresetInvalid> {
            AssetPresetRepository(source).presets()
        }

        assertEquals("test-preset", error.id)
        assertEquals("unsupported schemaVersion 2", error.reason)
    }

    @Test
    fun `lists presets sorted by name and looks up by id`() = runTest {
        val source = FakePresetAssetSource(
            mapOf(
                "presets/b.json" to validPresetJson
                    .replace("test-preset", "zeta")
                    .replace("\"Test\"", "\"Zeta\""),
                "presets/a.json" to validPresetJson,
            ),
        )
        val repository = AssetPresetRepository(source)

        assertEquals(listOf("Test", "Zeta"), repository.presets().map { it.name })
        assertNotNull(repository.preset("zeta"))
        assertNull(repository.preset("missing"))
    }

    @Test
    fun `ignores non-json files`() = runTest {
        val source = FakePresetAssetSource(
            mapOf(
                "presets/notes.txt" to "not a preset",
                "presets/a.json" to validPresetJson,
            ),
        )

        assertEquals(1, AssetPresetRepository(source).presets().size)
    }

    @Test
    fun `returns an empty list when the asset directory is missing`() = runTest {
        assertEquals(emptyList(), AssetPresetRepository(FakePresetAssetSource(emptyMap())).presets())
    }
}
