// Almanac Calendar — iOS and iPadOS.
// Starboard screen calendars.new (New calendar): Name a calendar and pick its colour.
// Colours come from the generated asset catalog, sizes from the density.

import SwiftUI


struct NewCalendarView: View {
    @Environment(\.almanacTokens) private var tokens

    var body: some View {
        VStack(alignment: .leading, spacing: tokens.gapMd) {
            Text("New calendar").font(.title2.weight(.semibold)).foregroundStyle(DesignTokens.ink)  // heading
            TextField("Name", text: .constant(""))  // name
            ColorPicker()  // colour: the color-picker widget
            HStack {  // buttons
                Button("Cancel") { /* calendar.month */ }  // cancel
                AlmanacButton("Create", role: .primary) { /* calendar.month */ }  // create
            }
        }
        .background(DesignTokens.surface)
    }
}
