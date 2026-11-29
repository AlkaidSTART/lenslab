package com.lenslab.domain

/**
 * Read access to the preset catalog.
 *
 * Implementations live in `data/`. ViewModels depend on this interface only, so
 * the source of presets (assets, remote, user library) stays an implementation
 * detail.
 */
interface PresetRepository {
    /** All available presets, ordered by name. */
    suspend fun presets(): List<Preset>

    /** Looks up one preset by its stable identifier. */
    suspend fun preset(id: String): Preset?
}
