package com.lenslab.data.di

import android.content.Context
import com.lenslab.data.AndroidPresetAssetSource
import com.lenslab.data.AssetPresetRepository
import com.lenslab.domain.PresetRepository

/**
 * Plain constructor-injection container. Feature code receives the
 * repositories it needs from here; it never constructs them.
 */
class RepositoryContainer private constructor(
    val presetRepository: PresetRepository,
) {
    companion object {
        fun create(context: Context): RepositoryContainer {
            return RepositoryContainer(
                presetRepository = AssetPresetRepository(AndroidPresetAssetSource(context.assets)),
            )
        }
    }
}
