// Almanac Tasks — iOS and iPadOS.
// Starboard screen tasks.search (Search): Find tasks in every list by title, step or note.
// Colours come from the generated asset catalog, sizes from the density.

import SwiftUI


struct SearchView: View {
    @Environment(\.almanacTokens) private var tokens

    var body: some View {
        VStack(alignment: .leading, spacing: tokens.gapMd) {
            SearchBar()  // search: the search-bar widget
            List { /* Matching tasks, grouped by list */ }  // results
        }
        .background(DesignTokens.surface)
    }
}
