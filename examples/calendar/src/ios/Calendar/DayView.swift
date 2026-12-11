// Almanac Calendar — iOS and iPadOS.
// Starboard screen calendar.day (Day): One day hour by hour, with the selected event's details beside it on wide screens.
// Colours come from the generated asset catalog, sizes from the density.

import SwiftUI


struct DayView: View {
    @Environment(\.almanacTokens) private var tokens

    var body: some View {
        VStack(alignment: .leading, spacing: tokens.gapMd) {
            HStack(spacing: tokens.gapSm) {  // app-bar
                Text("Wednesday 10 March").font(.title2.weight(.semibold)).foregroundStyle(DesignTokens.ink)  // title
                AlmanacButton("New event", role: .primary) { /* event.edit */ }  // add
            }
            .padding(.horizontal, tokens.gapMd)
            ViewSwitcher()  // views: the view-switcher widget
            Picker("week-strip", selection: .constant(0)) { ForEach(Array(["M 8", "T 9", "W 10", "T 11", "F 12"].enumerated()), id: \.offset) { Text($0.element).tag($0.offset) } }.pickerStyle(.segmented)  // week-strip
            ScrollView {  // hours
                EventChip()  // standup: the event-chip widget
                Divider().overlay(DesignTokens.nowLine)  // now
                EventChip()  // lunch: the event-chip widget
            }
            PhoneTabs()  // tabs: the phone-tabs widget
        }
        .background(DesignTokens.surface)
    }
}
