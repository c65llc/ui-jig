// Almanac Tasks — iOS and iPadOS.
// Starboard screen task.delete (Delete a task): Asks before deleting a task with steps or notes; a bare task is deleted with Undo instead.
// Colours come from the generated asset catalog, sizes from the density.

import SwiftUI


struct DeleteTaskView: View {
    @Environment(\.almanacTokens) private var tokens

    var body: some View {
        VStack(alignment: .leading, spacing: tokens.gapMd) {
            Text("Delete “Plan the garden”?").font(.title2.weight(.semibold)).foregroundStyle(DesignTokens.ink)  // question
            Text("Its three steps and notes go too.").foregroundStyle(DesignTokens.inkMuted)  // detail
            HStack {  // choices
                Button("Cancel") { /*  */ }  // cancel
                Button("Delete task") { /* list.tasks */ }  // delete
            }
        }
        .background(DesignTokens.surface)
    }
}
