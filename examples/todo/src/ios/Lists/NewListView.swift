// Almanac Tasks — iOS and iPadOS.
// Starboard screen list.new (New list): Name a list and pick its colour; the same dialog renames one.
// Colours come from the generated asset catalog, sizes from the density.

import SwiftUI


struct NewListView: View {
    @Environment(\.almanacTokens) private var tokens

    var body: some View {
        VStack(alignment: .leading, spacing: tokens.gapMd) {
            Text("New list").font(.title2.weight(.semibold)).foregroundStyle(DesignTokens.ink)  // heading
            TextField("Name", text: .constant(""))  // name
            ColorPicker()  // colour: the color-picker widget
            HStack {  // buttons
                Button("Cancel") { /*  */ }  // cancel
                AlmanacButton("Create list", role: .primary) { /* list.tasks */ }  // create
            }
        }
        .background(DesignTokens.surface)
    }
}
