// Almanac Tasks — iOS and iPadOS.
// Starboard screen list.tasks (List): One list's tasks, open first, completed below, and the bar that adds a task.
// Colours come from the generated asset catalog, sizes from the density.

import SwiftUI


struct ListView: View {
    @Environment(\.almanacTokens) private var tokens

    var body: some View {
        VStack(alignment: .leading, spacing: tokens.gapMd) {
            HStack(spacing: tokens.gapSm) {  // app-bar
                Button("Lists") { /* lists.home */ }  // back
                Text("Groceries").font(.title2.weight(.semibold)).foregroundStyle(DesignTokens.ink)  // title
                Button("Rename") { /* list.new */ }  // rename
            }
            .padding(.horizontal, tokens.gapMd)
            List { /* Open tasks */ }  // open
            VStack(alignment: .leading, spacing: tokens.gapSm) {  // completed
                List { /* Completed tasks */ }  // done
            }
            AddTaskBar()  // add: the add-task-bar widget
        }
        .background(DesignTokens.surface)
    }
}
