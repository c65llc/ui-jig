// Almanac Calendar — iOS and iPadOS.
// Starboard screen calendar.month (Month): The month as a grid of days, each with its events, and the place the app opens.
// Colours come from the generated asset catalog, sizes from the density.

import SwiftUI


struct MonthView: View {
    @Environment(\.almanacTokens) private var tokens

    var body: some View {
        VStack(alignment: .leading, spacing: tokens.gapMd) {
            HStack(spacing: tokens.gapSm) {  // app-bar
                Text("March 2027").font(.title2.weight(.semibold)).foregroundStyle(DesignTokens.ink)  // title
                Button("Search") { /* calendar.search */ }  // search
                AlmanacButton("New event", role: .primary) { /* event.edit */ }  // add
            }
            .padding(.horizontal, tokens.gapMd)
            ViewSwitcher()  // views: the view-switcher widget
            LazyVGrid(columns: Array(repeating: GridItem(.flexible()), count: 7), spacing: tokens.gapSm) {  // grid
                Text("1").foregroundStyle(DesignTokens.inkMuted)  // monday
                Text("2").foregroundStyle(DesignTokens.inkMuted)  // tuesday
                VStack(alignment: .leading, spacing: tokens.gapSm) {  // wednesday
                    Text("3 · Standup").font(.callout)
                }
                .background(DesignTokens.surfaceRaised, in: RoundedRectangle(cornerRadius: DesignTokens.radiusMd))
                Text("4").foregroundStyle(DesignTokens.inkMuted)  // thursday
                VStack(alignment: .leading, spacing: tokens.gapSm) {  // friday
                    Text("5 · Dentist").font(.callout)
                }
                .background(DesignTokens.surfaceRaised, in: RoundedRectangle(cornerRadius: DesignTokens.radiusMd))
                Text("6").foregroundStyle(DesignTokens.inkMuted)  // saturday
                Text("7").foregroundStyle(DesignTokens.inkMuted)  // sunday
            }
            List { /* The selected day's events */ }  // agenda
            PhoneTabs()  // tabs: the phone-tabs widget
        }
        .background(DesignTokens.surface)
    }
}
