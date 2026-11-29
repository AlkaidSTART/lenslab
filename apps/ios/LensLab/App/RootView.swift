import SwiftUI

struct RootView: View {
    @Environment(AppCoordinator.self) private var coordinator

    var body: some View {
        @Bindable var coordinator = coordinator

        TabView(selection: $coordinator.selectedTab) {
            CameraView()
                .tabItem { Label("Camera", systemImage: "camera") }
                .tag(AppCoordinator.Tab.camera)

            GalleryView()
                .tabItem { Label("Gallery", systemImage: "photo.on.rectangle.angled") }
                .tag(AppCoordinator.Tab.gallery)

            PresetsView()
                .tabItem { Label("Presets", systemImage: "camera.filters") }
                .tag(AppCoordinator.Tab.presets)

            SettingsView()
                .tabItem { Label("Settings", systemImage: "gearshape") }
                .tag(AppCoordinator.Tab.settings)
        }
    }
}
