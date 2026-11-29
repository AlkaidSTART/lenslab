import Foundation
import Observation

/// View state for `PresetsView`.
@MainActor
@Observable
final class PresetsViewModel {
    enum State: Equatable {
        case loading
        case loaded([Preset])
        case failed(String)
    }

    private(set) var state: State = .loading

    func load(from repository: any PresetRepository) async {
        state = .loading
        do {
            state = .loaded(try await repository.presets())
        } catch let error as DomainError {
            state = .failed(error.localizedDescription)
        } catch {
            state = .failed(DomainError.unsupported("presets").localizedDescription)
        }
    }
}
