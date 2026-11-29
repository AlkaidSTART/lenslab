import Foundation
import Observation

/// Top-level navigation and dependency composition root.
///
/// Owns the selected tab and constructs repositories once. Feature views read
/// it from the environment; they never instantiate repositories themselves.
@MainActor
@Observable
final class AppCoordinator {
    enum Tab: Hashable {
        case camera
        case gallery
        case presets
        case settings
    }

    var selectedTab: Tab = .camera

    let presetRepository: any PresetRepository

    init(presetRepository: (any PresetRepository)? = nil) {
        self.presetRepository = presetRepository ?? BundledPresetRepository()
    }
}
