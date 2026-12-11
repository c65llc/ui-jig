// Almanac Calendar — iOS and iPadOS.
// Starboard screen event.delete (Delete a repeating event): Asks whether deleting a repeating event removes this one or every one after it.
// Colours come from the generated asset catalog, sizes from the density.

import SwiftUI


struct DeleteEventView: View {
    @Environment(\.almanacTokens) private var tokens

    var body: some View {
        VStack(alignment: .leading, spacing: tokens.gapMd) {
            Text("Delete “Standup”?").font(.title2.weight(.semibold)).foregroundStyle(DesignTokens.ink)  // question
            Text("This is a repeating event.").foregroundStyle(DesignTokens.inkMuted)  // detail
            VStack(alignment: .leading, spacing: tokens.gapSm) {  // choices
                Button("Delete this event only") { /* calendar.month */ }  // this-only
                Button("Delete all future events") { /* calendar.month */ }  // all-future
                Button("Cancel") { /* event.detail */ }  // cancel
            }
        }
        .background(DesignTokens.surface)
    }
}
