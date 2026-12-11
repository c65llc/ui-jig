// Almanac Tasks — macOS.
// Starboard screen settings.window (Settings): Where new tasks go, whether completed tasks are hidden, sounds, and the appearance.
// Colours come from the generated asset catalog, sizes from the density.

import SwiftUI


struct SettingsWindow: View {
    @Environment(\.almanacTokens) private var tokens

    var body: some View {
        VStack(alignment: .leading, spacing: tokens.gapMd) {
            Picker("panes", selection: .constant(0)) { ForEach(Array(["General", "Accounts", "Smart lists"].enumerated()), id: \.offset) { Text($0.element).tag($0.offset) } }.pickerStyle(.segmented)  // panes
            Section("general") {  // general
                AccountHeader()  // account: the account-header widget
                TextField("Add new tasks on top", text: .constant(""))  // add-to-top
                TextField("Hide completed tasks", text: .constant(""))  // hide-completed
                TextField("Completion sound", text: .constant(""))  // sound
                TextField("Row density", text: .constant(""))  // density
            }
        }
        .background(DesignTokens.surface)
    }
}
