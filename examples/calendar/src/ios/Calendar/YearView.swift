// Almanac Calendar — iOS and iPadOS.
// Starboard screen calendar.year (Year): Twelve small months at once, to see busy weeks and jump to any day.
// Colours come from the generated asset catalog, sizes from the density.

import SwiftUI


struct YearView: View {
    @Environment(\.almanacTokens) private var tokens

    var body: some View {
        VStack(alignment: .leading, spacing: tokens.gapMd) {
            HStack(spacing: tokens.gapSm) {  // app-bar
                Text("2027").font(.title2.weight(.semibold)).foregroundStyle(DesignTokens.ink)  // title
                Button("Today") { /* calendar.day */ }  // today
                AlmanacButton("New event", role: .primary) { /* event.edit */ }  // add
            }
            .padding(.horizontal, tokens.gapMd)
            ViewSwitcher()  // views: the view-switcher widget
            LazyVGrid(columns: Array(repeating: GridItem(.flexible()), count: 3), spacing: tokens.gapSm) {  // months
                VStack(alignment: .leading, spacing: tokens.gapSm) {  // january
                    Text("January").font(.callout)
                }
                .background(DesignTokens.surfaceRaised, in: RoundedRectangle(cornerRadius: DesignTokens.radiusMd))
                VStack(alignment: .leading, spacing: tokens.gapSm) {  // february
                    Text("February").font(.callout)
                }
                .background(DesignTokens.surfaceRaised, in: RoundedRectangle(cornerRadius: DesignTokens.radiusMd))
                VStack(alignment: .leading, spacing: tokens.gapSm) {  // march
                    Text("March").font(.callout)
                }
                .background(DesignTokens.surfaceRaised, in: RoundedRectangle(cornerRadius: DesignTokens.radiusMd))
                VStack(alignment: .leading, spacing: tokens.gapSm) {  // april
                    Text("April").font(.callout)
                }
                .background(DesignTokens.surfaceRaised, in: RoundedRectangle(cornerRadius: DesignTokens.radiusMd))
                VStack(alignment: .leading, spacing: tokens.gapSm) {  // may
                    Text("May").font(.callout)
                }
                .background(DesignTokens.surfaceRaised, in: RoundedRectangle(cornerRadius: DesignTokens.radiusMd))
                VStack(alignment: .leading, spacing: tokens.gapSm) {  // june
                    Text("June").font(.callout)
                }
                .background(DesignTokens.surfaceRaised, in: RoundedRectangle(cornerRadius: DesignTokens.radiusMd))
            }
            PhoneTabs()  // tabs: the phone-tabs widget
        }
        .background(DesignTokens.surface)
    }
}
