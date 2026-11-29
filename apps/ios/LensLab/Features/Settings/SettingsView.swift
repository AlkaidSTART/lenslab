import SwiftUI

struct SettingsView: View {
    var body: some View {
        NavigationStack {
            ContentUnavailableView {
                Label("Settings", systemImage: "gearshape")
            } description: {
                Text("Storage, capture defaults, and privacy controls live here.")
            }
            .navigationTitle("Settings")
        }
    }
}

#Preview {
    SettingsView()
}
