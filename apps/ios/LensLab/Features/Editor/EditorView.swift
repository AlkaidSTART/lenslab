import SwiftUI

struct EditorView: View {
    var body: some View {
        ContentUnavailableView {
            Label("Editor", systemImage: "slider.horizontal.3")
        } description: {
            Text("Non-destructive adjustments will be edited here.")
        }
    }
}

#Preview {
    EditorView()
}
