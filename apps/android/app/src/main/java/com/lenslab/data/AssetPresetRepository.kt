package com.lenslab.data

import com.lenslab.domain.DomainError
import com.lenslab.domain.Preset
import com.lenslab.domain.PresetRepository
import kotlinx.serialization.SerializationException
import kotlinx.serialization.json.Json

/**
 * Loads presets bundled in `assets/presets/`.
 *
 * Presets are validated at build time by `tools/preset-validator`. A malformed
 * bundled preset is a programming error, so it is reported as
 * [DomainError.PresetInvalid] rather than silently skipped.
 */
class AssetPresetRepository(
    private val assets: PresetAssetSource,
    private val directory: String = "presets",
    private val json: Json = Json { ignoreUnknownKeys = false },
) : PresetRepository {

    override suspend fun presets(): List<Preset> {
        return assets.list(directory)
            .filter { it.endsWith(".json") }
            .map { fileName -> decode(assets.read("$directory/$fileName"), fileName) }
            .sortedBy { it.name }
    }

    override suspend fun preset(id: String): Preset? = presets().firstOrNull { it.id == id }

    private fun decode(content: String, sourceName: String): Preset {
        val preset = try {
            json.decodeFromString(Preset.serializer(), content)
        } catch (error: SerializationException) {
            throw DomainError.PresetInvalid(sourceName, error.message ?: "malformed JSON")
        }

        if (preset.schemaVersion != SUPPORTED_SCHEMA_VERSION) {
            throw DomainError.PresetInvalid(
                preset.id,
                "unsupported schemaVersion ${preset.schemaVersion}",
            )
        }
        return preset
    }

    private companion object {
        const val SUPPORTED_SCHEMA_VERSION = 1
    }
}
