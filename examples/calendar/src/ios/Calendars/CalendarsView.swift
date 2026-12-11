// Almanac Calendar — iOS and iPadOS.
// Starboard screen calendars.manage (Calendars): Show or hide each calendar, change its colour, and add one.
// Colours come from the generated asset catalog, sizes from the density.

import SwiftUI


struct CalendarsView: View {
    @Environment(\.almanacTokens) private var tokens

    var body: some View {
        VStack(alignment: .leading, spacing: tokens.gapMd) {
            HStack(spacing: tokens.gapSm) {  // app-bar
                Text("Calendars").font(.title2.weight(.semibold)).foregroundStyle(DesignTokens.ink)  // heading
                Button("Done") { /* calendar.month */ }  // done
            }
            .padding(.horizontal, tokens.gapMd)
            AccountHeader()  // account: the account-header widget
            List { /* Calendars, each with a show check */ }  // calendars
            AlmanacButton("Add calendar", role: .primary) { /* calendars.new */ }  // add
        }
        .background(DesignTokens.surface)
    }
}
