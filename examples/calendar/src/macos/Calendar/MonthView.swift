// Almanac Calendar — macOS.
// Starboard screen calendar.month (Month): The month as a grid of days, each with its events, and the place the app opens.
// Colours come from the generated asset catalog, sizes from the density.

import SwiftUI


struct MonthView: View {
    @Environment(\.almanacTokens) private var tokens

    var body: some View {
        VStack(alignment: .leading, spacing: tokens.gapMd) {
            HStack(spacing: tokens.gapSm) {  // toolbar
                ViewSwitcher()  // views: the view-switcher widget
                Text("March 2027").font(.title2.weight(.semibold)).foregroundStyle(DesignTokens.ink)  // title
                Button("Today") { /* calendar.day */ }  // today
                Button("Search") { /* calendar.search */ }  // search
                AlmanacButton("New event", role: .primary) { /* event.edit */ }  // add
            }
            .padding(.horizontal, tokens.gapMd)
            HStack {  // window
                CalendarSidebar()  // side: the calendar-sidebar widget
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
            }
        }
        .background(DesignTokens.surface)
    }
}
