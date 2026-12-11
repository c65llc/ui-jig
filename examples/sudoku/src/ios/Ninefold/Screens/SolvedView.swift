import SwiftUI

/// play.solved: the dialog when the last digit lands.
struct SolvedView: View {
    @ObservedObject var model: GameModel
    let leave: () -> Void
    @State private var shown = false

    var body: some View {
        let tokens = model.tokens
        if let s = model.state {
            ZStack {
                DesignTokens.scrim.ignoresSafeArea()
                VStack(spacing: DesignTokens.gapSm) {
                    Text("Solved").font(.system(size: DesignTokens.textXl, weight: DesignTokens.weightStrong))
                    Text(formatTime(s.elapsed))
                        .font(.system(size: DesignTokens.textHero, weight: DesignTokens.weightGiven, design: .rounded))
                        .monospacedDigit()
                    if s.newBest {
                        Text("New best time")
                            .font(.system(size: DesignTokens.textSm, weight: DesignTokens.weightStrong))
                            .foregroundStyle(DesignTokens.success)
                            .padding(.horizontal, DesignTokens.gapSm).padding(.vertical, DesignTokens.gapXs)
                            .background(DesignTokens.successSoft, in: Capsule())
                    }
                    HStack(spacing: DesignTokens.gapSm) {
                        stat("Mistakes", "\(s.mistakes)")
                        stat("Hints", "\(s.hints)")
                        stat("Best", formatTime(model.stats[s.difficulty]?.best ?? s.elapsed))
                    }
                    Button("Next puzzle") { model.newGame(s.difficulty) }.buttonStyle(PrimaryButtonStyle(tokens: tokens))
                    ShareLink(item: "I solved a \(s.difficulty.label.lowercased()) Ninefold in \(formatTime(s.elapsed)).") { Text("Share") }
                        .buttonStyle(QuietButtonStyle(tokens: tokens))
                    Button("Home") { leave() }.buttonStyle(QuietButtonStyle(tokens: tokens))
                }
                .padding(DesignTokens.gapLg)
                .background(DesignTokens.surface, in: RoundedRectangle(cornerRadius: DesignTokens.radiusLg))
                .padding(DesignTokens.gapMd)
                .scaleEffect(shown ? 1 : 0.92)
                .opacity(shown ? 1 : 0)
                .onAppear {
                    withAnimation(.timingCurve(DesignTokens.easePop.x1, DesignTokens.easePop.y1, DesignTokens.easePop.x2, DesignTokens.easePop.y2,
                                               duration: DesignTokens.motionSettle)) { shown = true }
                    if model.settings.haptics { UINotificationFeedbackGenerator().notificationOccurred(.success) }
                }
            }
        }
    }

    private func stat(_ label: String, _ value: String) -> some View {
        VStack {
            Text(value).font(.system(size: DesignTokens.textLg, weight: DesignTokens.weightStrong, design: .rounded))
            Text(label).font(.system(size: DesignTokens.textSm)).foregroundStyle(DesignTokens.inkMuted)
        }
        .frame(maxWidth: .infinity)
        .padding(DesignTokens.gapSm)
        .background(DesignTokens.surfaceRaised, in: RoundedRectangle(cornerRadius: DesignTokens.radiusMd))
    }
}
