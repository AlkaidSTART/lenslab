package com.lenslab.domain

/**
 * A LensLab photography preset.
 *
 * Mirrors `packages/preset-schema/schema/preset.schema.json`. Field names are
 * identical to the JSON document; do not rename without bumping [schemaVersion].
 */
@kotlinx.serialization.Serializable
data class Preset(
    val schemaVersion: Int,
    val id: String,
    val name: String,
    val description: String? = null,
    val version: String,
    val category: PresetCategory? = null,
    val lut: LutReference? = null,
    val adjustments: Adjustments = Adjustments(),
    val metadata: Metadata? = null,
) {
    @kotlinx.serialization.Serializable
    data class LutReference(
        val file: String,
        val strength: Double? = null,
    )

    @kotlinx.serialization.Serializable
    data class Metadata(
        val author: String? = null,
        val createdAt: String? = null,
    )
}

@kotlinx.serialization.Serializable
enum class PresetCategory {
    @kotlinx.serialization.SerialName("film")
    Film,

    @kotlinx.serialization.SerialName("cinematic")
    Cinematic,

    @kotlinx.serialization.SerialName("vintage")
    Vintage,

    @kotlinx.serialization.SerialName("monochrome")
    Monochrome,

    @kotlinx.serialization.SerialName("custom")
    Custom,
}

/**
 * Normalized adjustment values. Ranges are documented in
 * `packages/color-spec/parameters.md`.
 */
@kotlinx.serialization.Serializable
data class Adjustments(
    val exposure: Double? = null,
    val contrast: Double? = null,
    val highlights: Double? = null,
    val shadows: Double? = null,
    val whites: Double? = null,
    val blacks: Double? = null,
    val temperature: Double? = null,
    val tint: Double? = null,
    val saturation: Double? = null,
    val vibrance: Double? = null,
    val clarity: Double? = null,
    val grain: Double? = null,
    val vignette: Double? = null,
)
