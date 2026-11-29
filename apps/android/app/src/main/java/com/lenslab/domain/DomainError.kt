package com.lenslab.domain

/**
 * Errors surfaced across the app. UI renders [userMessage]; no CameraX,
 * MediaStore, or IO exception escapes a repository untyped.
 */
sealed class DomainError(override val message: String) : Exception(message) {
    data object NotAuthorized : DomainError("Camera access is not authorized.")
    data object CameraUnavailable : DomainError("No camera is available on this device.")
    data object GraphicsUnavailable : DomainError("The graphics processor is unavailable.")

    data class ConfigurationFailed(val reason: String) :
        DomainError("The camera could not be configured: $reason")

    data class CaptureFailed(val reason: String) :
        DomainError("The photo could not be captured: $reason")

    data class PresetInvalid(val id: String, val reason: String) :
        DomainError("Preset $id is invalid: $reason")

    data class LutInvalid(val name: String, val reason: String) :
        DomainError("LUT $name is invalid: $reason")

    data class ResourceMissing(val name: String) :
        DomainError("Missing bundled resource: $name")

    data class Unsupported(val feature: String) :
        DomainError("$feature is not supported.")
}
