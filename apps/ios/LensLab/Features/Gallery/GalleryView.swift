import SwiftUI

struct GalleryView: View {
    var body: some View {
        ContentUnavailableView {
            Label("Gallery", systemImage: "photo.on.rectangle.angled")
        } description: {
            Text("Captured photos will appear here.")
        }
    }
}

#Preview {
    GalleryView()
}
