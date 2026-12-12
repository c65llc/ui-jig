import SwiftUI

/// play.pause: a sheet over the blurred board; the clock stops while it is up.
struct PauseView: View {
    @ObservedObject var model: GameModel
    let leave: () -> Void
    @State private var settings = false

    var body: some View {
        let tokens = model.tokens
        VStack(spacing: DesignTokens.gapSm) {
            Text("Paused").font(.system(size: DesignTokens.textXl, weight: DesignTokens.weightStrong))
            if let s = model.state {
                Text("\(s.difficulty.label) · \(formatTime(s.elapsed)) · \(s.mistakes) mistakes").foregroundStyle(DesignTokens.inkMuted)
            }
            Button("Resume") { model.setPaused(false) }.buttonStyle(PrimaryButtonStyle(tokens: tokens))
            Button("Restart this puzzle") { model.restart() }.buttonStyle(QuietButtonStyle(tokens: tokens))
            Button("New game") { leave() }.buttonStyle(QuietButtonStyle(tokens: tokens))
            Button("Settings") { settings = true }.buttonStyle(QuietButtonStyle(tokens: tokens))
        }
        .padding(DesignTokens.gapLg)
        .sheet(isPresented: $settings) { NavigationStack { SettingsView(model: model) } }
    }
}
