// Almanac Tasks — iOS and iPadOS.
// Starboard screen lists.home (Lists): Where the phone app opens, the smart lists above the person's own lists and groups.
// Colours come from the generated asset catalog, sizes from the density.

import SwiftUI


struct ListsView: View {
    @Environment(\.almanacTokens) private var tokens

    var body: some View {
        VStack(alignment: .leading, spacing: tokens.gapMd) {
            AccountHeader()  // account: the account-header widget
            Button("Search") { /* tasks.search */ }  // search
            VStack(alignment: .leading, spacing: tokens.gapSm) {  // smart
                ListRow()  // my-day: the list-row widget
                ListRow()  // important: the list-row widget
                ListRow()  // planned: the list-row widget
            }
            List { /* The person's own lists */ }  // lists
            HStack {  // footer
                AlmanacButton("New list", role: .primary) { /* list.new */ }  // new-list
                Button("Settings") { /* settings.list */ }  // settings
            }
        }
        .background(DesignTokens.surface)
    }
}
