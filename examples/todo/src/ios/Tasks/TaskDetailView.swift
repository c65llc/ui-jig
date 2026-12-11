// Almanac Tasks — iOS and iPadOS.
// Starboard screen task.detail (Task): Everything about one task, its steps, My Day, the reminder, due date and notes, and the way to delete it.
// Colours come from the generated asset catalog, sizes from the density.

import SwiftUI


struct TaskDetailView: View {
    @Environment(\.almanacTokens) private var tokens

    var body: some View {
        VStack(alignment: .leading, spacing: tokens.gapMd) {
            HStack(spacing: tokens.gapSm) {  // app-bar
                Button("Back") { /* list.tasks */ }  // back
            }
            .padding(.horizontal, tokens.gapMd)
            HStack {  // summary
                Button("Complete") { /*  */ }  // check
                TextField("Oat milk", text: .constant(""))  // title
                Button("Important") { /*  */ }  // star
            }
            List { /* Steps */ }  // steps
            Button("Add to My Day") { /*  */ }  // my-day
            DateTimeField()  // due: the date-time-field widget
            TextField("Remind me", text: .constant(""))  // remind
            TextField("Notes", text: .constant(""))  // notes
            HStack {  // footer
                Text("Created today").foregroundStyle(DesignTokens.inkMuted)  // created
                Button("Delete task") { /* task.delete */ }  // delete
            }
        }
        .background(DesignTokens.surface)
    }
}
