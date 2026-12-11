import SwiftUI

/// Undo, erase, notes and hint; notes stays filled while it is on.
struct ToolRow: View {
    @ObservedObject var model: GameModel
    let tokens: DesignTokens

    var body: some View {
        HStack(spacing: DesignTokens.gapXs) {
            tool("Undo", "arrow.uturn.backward") { model.undo() }
            tool("Erase", "eraser") { model.erase() }
            tool("Notes", "pencil", on: model.state?.notesMode == true) { model.toggleNotes() }
            tool("Hint", "lightbulb") { model.hint() }
        }
    }

    private func tool(_ label: String, _ symbol: String, on: Bool = false, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            VStack(spacing: 2) {
                Image(systemName: symbol)
                Text(label).font(.system(size: DesignTokens.textSm))
            }
            .frame(maxWidth: .infinity, minHeight: tokens.toolTarget)
            .foregroundStyle(on ? DesignTokens.toolOnInk : DesignTokens.toolInk)
            .background(on ? DesignTokens.toolOnBg : .clear, in: RoundedRectangle(cornerRadius: DesignTokens.radiusMd))
        }
        .buttonStyle(.plain)
        .accessibilityAddTraits(on ? .isSelected : [])
    }
}
