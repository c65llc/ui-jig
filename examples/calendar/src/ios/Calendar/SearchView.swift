// Almanac Calendar — iOS and iPadOS.
// Starboard screen calendar.search (Search): Find events by title, place or notes, newest first.
// Colours come from the generated asset catalog, sizes from the density.

import SwiftUI


struct SearchView: View {
    @Environment(\.almanacTokens) private var tokens

    var body: some View {
        VStack(alignment: .leading, spacing: tokens.gapMd) {
            SearchBar()  // search: the search-bar widget
            List { /* Matching events */ }  // results
        }
        .background(DesignTokens.surface)
    }
}
