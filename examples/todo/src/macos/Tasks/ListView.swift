// Almanac Tasks — macOS.
// Starboard screen list.tasks (List): One list's tasks, open first, completed below, and the bar that adds a task.
// Colours come from the generated asset catalog, sizes from the density.

import SwiftUI


struct ListView: View {
    @Environment(\.almanacTokens) private var tokens

    var body: some View {
        VStack(alignment: .leading, spacing: tokens.gapMd) {
            HSplitView {  // window
                ListsSidebar()  // side: the lists-sidebar widget
                VStack(alignment: .leading, spacing: tokens.gapSm) {  // main
                    HStack(spacing: tokens.gapSm) {  // header
                        Text("Groceries").font(.title2.weight(.semibold)).foregroundStyle(DesignTokens.ink)  // title
                        Button("Search") { /* tasks.search */ }  // search
                        Button("Rename") { /* list.new */ }  // rename
                    }
                    .padding(.horizontal, tokens.gapMd)
                    AddTaskBar()  // add: the add-task-bar widget
                    List { /* Open tasks */ }  // open
                    VStack(alignment: .leading, spacing: tokens.gapSm) {  // completed
                        List { /* Completed tasks */ }  // done
                    }
                }
                Section("Task") {  // detail
                    Text("Oat milk").font(.title2.weight(.semibold)).foregroundStyle(DesignTokens.ink)  // task-title
                    Button("Details") { /* task.detail */ }  // open-detail
                }
            }
        }
        .background(DesignTokens.surface)
    }
}
