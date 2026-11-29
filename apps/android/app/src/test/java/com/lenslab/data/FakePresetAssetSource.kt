package com.lenslab.data

/** In-memory [PresetAssetSource] over a fixed path-to-content map. */
class FakePresetAssetSource(
    private val files: Map<String, String>,
) : PresetAssetSource {

    override fun list(directory: String): List<String> {
        return files.keys
            .filter { it.startsWith("$directory/") }
            .map { it.removePrefix("$directory/") }
            .filter { !it.contains('/') }
    }

    override fun read(path: String): String {
        return files[path] ?: throw com.lenslab.domain.DomainError.ResourceMissing(path)
    }
}
