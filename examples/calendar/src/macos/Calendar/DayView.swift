// Almanac Calendar — macOS.
// Starboard screen calendar.day (Day): One day hour by hour, with the selected event's details beside it on wide screens.
// Colours come from the generated asset catalog, sizes from the density.

import SwiftUI


struct DayView: View {
    @Environment(\.almanacTokens) private var tokens

    var body: some View {
        VStack(alignment: .leading, spacing: tokens.gapMd) {
            HStack(spacing: tokens.gapSm) {  // toolbar
                ViewSwitcher()  // views: the view-switcher widget
                Text("Wednesday 10 March 2027").font(.title2.weight(.semibold)).foregroundStyle(DesignTokens.ink)  // title
                AlmanacButton("New event", role: .primary) { /* event.edit */ }  // add
            }
            .padding(.horizontal, tokens.gapMd)
            HSplitView {  // window
                CalendarSidebar()  // side: the calendar-sidebar widget
                ScrollView {  // hours
                    EventChip()  // standup: the event-chip widget
                    Divider().overlay(DesignTokens.nowLine)  // now
                    EventChip()  // lunch: the event-chip widget
                }
                Section("Event") {  // inspector
                    Text("Standup").font(.title2.weight(.semibold)).foregroundStyle(DesignTokens.ink)  // event-title
                    Text("9:00 – 9:15 AM").foregroundStyle(DesignTokens.inkMuted)  // event-when
                    Button("Details") { /* event.detail */ }  // open
                }
            }
        }
        .background(DesignTokens.surface)
    }
}
