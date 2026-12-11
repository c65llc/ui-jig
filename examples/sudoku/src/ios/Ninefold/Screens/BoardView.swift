import SwiftUI

/// play.board: the puzzle, the tools and the keypad.
struct BoardView: View {
    @ObservedObject var model: GameModel
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        let tokens = model.tokens
        if let game = model.state {
            VStack(spacing: DesignTokens.gapMd) {
                BoardGrid(model: model, tokens: tokens)
                    .blur(radius: game.paused ? 12 : 0) // a pause is not a free look
                    .shadow(color: DesignTokens.elevation[1].color, radius: DesignTokens.elevation[1].blur / 2, y: DesignTokens.elevation[1].y)
                HStack {
                    Text("Mistakes \(game.mistakes)")
                    Spacer()
                    if game.hintCell >= 0 {
                        Text("Only \(game.grid[game.hintCell]) fits here").foregroundStyle(DesignTokens.hint).fontWeight(DesignTokens.weightStrong)
                    }
                    Spacer()
                    Text("Hints \(game.hints)")
                }
                .font(.system(size: DesignTokens.textSm))
                .foregroundStyle(DesignTokens.inkMuted)
                ToolRow(model: model, tokens: tokens)
                KeypadView(model: model, tokens: tokens)
                Spacer(minLength: 0)
            }
            .padding(.horizontal, DesignTokens.gapSm)
            .background(DesignTokens.surface)
            .navigationTitle(game.difficulty.label + (game.daily ? " · Daily" : ""))
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItemGroup(placement: .topBarTrailing) {
                    if model.settings.showTimer { TimerLabel(seconds: game.elapsed, paused: game.paused) }
                    Button { model.setPaused(true) } label: { Image(systemName: "pause.fill") }
                        .accessibilityLabel("Pause")
                }
            }
            .sheet(isPresented: Binding(get: { game.paused }, set: { if !$0 { model.setPaused(false) } })) {
                PauseView(model: model, leave: { dismiss() })
                    .presentationDetents([.medium])
            }
            .overlay {
                if game.solved { SolvedView(model: model, leave: { dismiss() }) }
            }
            .onAppear { model.startClock() }
            .onDisappear { model.stopClock() }
        }
    }
}
