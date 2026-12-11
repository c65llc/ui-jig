// Almanac Calendar — iOS and iPadOS.
// Starboard screen event.edit (New event): Make an event or change one; the same form for both.
// Colours come from the generated asset catalog, sizes from the density.

import SwiftUI


struct EventEditView: View {
    @Environment(\.almanacTokens) private var tokens

    var body: some View {
        VStack(alignment: .leading, spacing: tokens.gapMd) {
            HStack(spacing: tokens.gapSm) {  // app-bar
                Button("Cancel") { /* calendar.month */ }  // cancel
                Text("New event").font(.title2.weight(.semibold)).foregroundStyle(DesignTokens.ink)  // heading
                AlmanacButton("Add", role: .primary) { /* event.detail */ }  // save
            }
            .padding(.horizontal, tokens.gapMd)
            Form {  // form
                TextField("Title", text: .constant(""))  // title
                TextField("Location or video call", text: .constant(""))  // place
                TextField("All day", text: .constant(""))  // all-day
                DateTimeField()  // starts: the date-time-field widget
                DateTimeField()  // ends: the date-time-field widget
                TextField("Calendar", text: .constant(""))  // calendar
                TextField("Alert", text: .constant(""))  // alert
                TextField("Invitees", text: .constant(""))  // invitees
                TextField("Notes", text: .constant(""))  // notes
            }
        }
        .background(DesignTokens.surface)
    }
}
