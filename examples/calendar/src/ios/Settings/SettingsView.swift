// Almanac Calendar — iOS and iPadOS.
// Starboard screen settings.list (Settings): The same settings as a pushed list on phones and tablets.
// Colours come from the generated asset catalog, sizes from the density.

import SwiftUI


struct SettingsView: View {
    @Environment(\.almanacTokens) private var tokens

    var body: some View {
        VStack(alignment: .leading, spacing: tokens.gapMd) {
            HStack(spacing: tokens.gapSm) {  // app-bar
                Button("Back") { /* calendar.month */ }  // back
                Text("Settings").font(.title2.weight(.semibold)).foregroundStyle(DesignTokens.ink)  // heading
            }
            .padding(.horizontal, tokens.gapMd)
            AccountHeader()  // account: the account-header widget
            List { /* Settings */ }  // options
        }
        .background(DesignTokens.surface)
    }
}
