import SwiftUI

struct CameraView: View {
    var body: some View {
        ContentUnavailableView {
            Label("Camera", systemImage: "camera")
        } description: {
            Text("The capture engine lands next: session control, focus, exposure, and white balance.")
        }
    }
}

#Preview {
    CameraView()
}
