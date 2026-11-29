import SwiftUI

/// Lists the preset catalog. Loading state is owned by a view model so this
/// view stays a pure function of state.
struct PresetsView: View {
    @Environment(AppCoordinator.self) private var coordinator
    @State private var model = PresetsViewModel()

    var body: some View {
        NavigationStack {
            Group {
                switch model.state {
                case .loading:
                    ProgressView("Loading presets")
                case let .failed(message):
                    ContentUnavailableView {
                        Label("Presets unavailable", systemImage: "exclamationmark.triangle")
                    } description: {
                        Text(message)
                    } actions: {
                        Button("Retry") {
                            Task { await model.load(from: coordinator.presetRepository) }
                        }
                    }
                case let .loaded(presets):
                    if presets.isEmpty {
                        ContentUnavailableView {
                            Label("No presets", systemImage: "camera.filters")
                        } description: {
                            Text("Bundled presets will appear here.")
                        }
                    } else {
                        List(presets) { preset in
                            PresetRow(preset: preset)
                        }
                    }
                }
            }
            .navigationTitle("Presets")
            .task {
                await model.load(from: coordinator.presetRepository)
            }
        }
    }
}

private struct PresetRow: View {
    let preset: Preset

    var body: some View {
        VStack(alignment: .leading, spacing: 2) {
            Text(preset.name)
                .font(.body)
            if let description = preset.description {
                Text(description)
                    .font(.caption)
                    .foregroundStyle(.secondary)
            }
        }
        .padding(.vertical, 2)
    }
}

#Preview {
    PresetsView()
        .environment(AppCoordinator())
}
