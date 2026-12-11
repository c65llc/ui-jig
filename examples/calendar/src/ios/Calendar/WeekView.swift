// Almanac Calendar — iOS and iPadOS.
// Starboard screen calendar.week (Week): Seven days side by side, hour by hour, to see when there is room.
// Colours come from the generated asset catalog, sizes from the density.

import SwiftUI


struct WeekView: View {
    @Environment(\.almanacTokens) private var tokens

    var body: some View {
        VStack(alignment: .leading, spacing: tokens.gapMd) {
            HStack(spacing: tokens.gapSm) {  // app-bar
                Text("Week 10").font(.title2.weight(.semibold)).foregroundStyle(DesignTokens.ink)  // title
                Button("Today") { /* calendar.day */ }  // today
                AlmanacButton("New event", role: .primary) { /* event.edit */ }  // add
            }
            .padding(.horizontal, tokens.gapMd)
            ViewSwitcher()  // views: the view-switcher widget
            HStack {  // all-day
                VStack(alignment: .leading, spacing: tokens.gapSm) {  // holiday
                    Text("All-day · Spring break").font(.callout)
                }
                .background(DesignTokens.surfaceRaised, in: RoundedRectangle(cornerRadius: DesignTokens.radiusMd))
            }
            ScrollView {  // hours
                HStack {  // days
                    VStack(alignment: .leading, spacing: tokens.gapSm) {  // hour-labels
                        Text("9 AM").foregroundStyle(DesignTokens.inkMuted)  // nine
                        Text("10 AM").foregroundStyle(DesignTokens.inkMuted)  // ten
                    }
                    VStack(alignment: .leading, spacing: tokens.gapSm) {  // monday
                        EventChip()  // standup: the event-chip widget
                    }
                    VStack(alignment: .leading, spacing: tokens.gapSm) {  // tuesday
                        EventChip()  // design-review: the event-chip widget
                    }
                    VStack(alignment: .leading, spacing: tokens.gapSm) {  // wednesday
                        Divider().overlay(DesignTokens.nowLine)  // now
                    }
                }
            }
            PhoneTabs()  // tabs: the phone-tabs widget
        }
        .background(DesignTokens.surface)
    }
}
