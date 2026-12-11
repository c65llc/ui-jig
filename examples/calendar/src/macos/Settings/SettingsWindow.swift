// Almanac Calendar — macOS.
// Starboard screen settings.window (Settings): The week's first day, the default alert and calendar, time zones, and the appearance.
// Colours come from the generated asset catalog, sizes from the density.

import SwiftUI


struct SettingsWindow: View {
    @Environment(\.almanacTokens) private var tokens

    var body: some View {
        VStack(alignment: .leading, spacing: tokens.gapMd) {
            Picker("panes", selection: .constant(0)) { ForEach(Array(["General", "Accounts", "Alerts", "Advanced"].enumerated()), id: \.offset) { Text($0.element).tag($0.offset) } }.pickerStyle(.segmented)  // panes
            Form {  // general
                AccountHeader()  // account: the account-header widget
                TextField("Start week on", text: .constant(""))  // week-starts
                TextField("Default calendar", text: .constant(""))  // default-calendar
                TextField("Time zone support", text: .constant(""))  // time-zones
                TextField("Row density", text: .constant(""))  // density
            }
        }
        .background(DesignTokens.surface)
    }
}
