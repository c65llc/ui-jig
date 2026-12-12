import SwiftUI

/// settings.main: appearance, board size and the assists a player can turn off.
struct SettingsView: View {
    @ObservedObject var model: GameModel

    var body: some View {
        let tokens = model.tokens
        Form {
            Section("Look") {
                VStack(alignment: .leading) {
                    Text("Appearance")
                    ChipPicker(options: [(.auto, "Auto"), (.light, "Light"), (.dark, "Dark")],
                               selection: $model.settings.appearance, tokens: tokens)
                }
                VStack(alignment: .leading) {
                    Text("Board size")
                    ChipPicker(options: [("compact", "Compact"), ("standard", "Standard"), ("relaxed", "Large")],
                               selection: $model.settings.density, tokens: tokens)
                }
            }
            Section("Assists") {
                Toggle("Highlight row, column and box", isOn: $model.settings.highlightPeers)
                Toggle("Show conflicts", isOn: $model.settings.showConflicts)
                Toggle("Clear notes automatically", isOn: $model.settings.autoClearNotes)
                Toggle("Show the timer", isOn: $model.settings.showTimer)
                Toggle("Haptics", isOn: $model.settings.haptics)
            }
        }
        .navigationTitle("Settings")
    }
}
