// Almanac Calendar — iOS and iPadOS.
// Starboard screen event.detail (Event): Everything about one event, and the way to change or delete it.
// Colours come from the generated asset catalog, sizes from the density.

import SwiftUI
import MapKit

struct EventDetailView: View {
    @Environment(\.almanacTokens) private var tokens

    var body: some View {
        VStack(alignment: .leading, spacing: tokens.gapMd) {
            HStack(spacing: tokens.gapSm) {  // app-bar
                Button("Back") { /* calendar.month */ }  // back
                Button("Edit") { /* event.edit */ }  // edit
            }
            .padding(.horizontal, tokens.gapMd)
            Section("summary") {  // summary
                Text("Design review").font(.title2.weight(.semibold)).foregroundStyle(DesignTokens.ink)  // title
                Text("Tue 9 March · 2:00 – 3:00 PM").foregroundStyle(DesignTokens.inkMuted)  // when
                ListRow()  // calendar: the list-row widget
            }
            Map()  // place: Studio B
            List { /* Invitees */ }  // invitees
            Text("Alert 10 minutes before").foregroundStyle(DesignTokens.inkMuted)  // alert
            Text("Notes").foregroundStyle(DesignTokens.inkMuted)  // notes
            Button("Delete event") { /* event.delete */ }  // delete
        }
        .background(DesignTokens.surface)
    }
}
