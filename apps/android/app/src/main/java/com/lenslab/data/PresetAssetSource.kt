package com.lenslab.data

import android.content.res.AssetManager
import java.io.IOException

/**
 * Minimal read-only view over the app's bundled assets.
 *
 * Exists so [AssetPresetRepository] can be unit-tested without Robolectric;
 * production code always uses [AndroidAssetSource].
 */
interface PresetAssetSource {
    /** File names directly inside [directory]; empty when the directory is missing. */
    fun list(directory: String): List<String>

    /** UTF-8 contents of [path]. */
    fun read(path: String): String
}

class AndroidPresetAssetSource(private val assets: AssetManager) : PresetAssetSource {

    override fun list(directory: String): List<String> {
        return try {
            assets.list(directory)?.toList().orEmpty()
        } catch (error: IOException) {
            emptyList()
        }
    }

    override fun read(path: String): String {
        return try {
            assets.open(path).bufferedReader().use { it.readText() }
        } catch (error: IOException) {
            throw com.lenslab.domain.DomainError.ResourceMissing(path)
        }
    }
}
