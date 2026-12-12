import SwiftUI

/// home.start: continue the game in progress, or choose a difficulty and start one.
struct HomeView: View {
    @ObservedObject var model: GameModel
    @State private var difficulty: Difficulty = .medium
    @State private var playing = false

    var body: some View {
        let tokens = model.tokens
        ScrollView {
            VStack(spacing: DesignTokens.gapLg) {
                VStack(spacing: DesignTokens.gapXs) {
                    mark.accessibilityHidden(true)
                    Text("Ninefold")
                        .font(.system(size: DesignTokens.textXl, weight: DesignTokens.weightGiven, design: .rounded))
                    Text("Nine rows, nine columns, nine boxes. One answer.")
                        .foregroundStyle(DesignTokens.inkMuted)
                        .multilineTextAlignment(.center)
                }
                if let saved = model.savedGame {
                    Button { playing = true } label: {
                        HStack {
                            Text("Continue").fontWeight(DesignTokens.weightStrong)
                            Text("\(saved.difficulty.label) · \(formatTime(saved.elapsed))").foregroundStyle(DesignTokens.inkMuted)
                            Spacer()
                            Image(systemName: "play.fill").foregroundStyle(DesignTokens.accentStrong)
                        }
                        .padding(DesignTokens.gapMd)
                        .background(DesignTokens.accentSoft, in: RoundedRectangle(cornerRadius: DesignTokens.radiusLg))
                    }
                    .buttonStyle(.plain)
                }
                VStack(alignment: .leading, spacing: DesignTokens.gapSm) {
                    Text("NEW GAME").font(.system(size: DesignTokens.textSm, weight: DesignTokens.weightStrong)).foregroundStyle(DesignTokens.inkMuted)
                    ChipPicker(options: Difficulty.allCases.map { ($0, $0.label) }, selection: $difficulty, tokens: tokens)
                    Button("Start") { model.newGame(difficulty); playing = true }
                        .buttonStyle(PrimaryButtonStyle(tokens: tokens))
                }
                Button {
                    model.newGame(.medium, seed: GameModel.dailySeed(), daily: true)
                    playing = true
                } label: {
                    Label("Daily puzzle", systemImage: "calendar")
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .padding(DesignTokens.gapMd)
                        .background(DesignTokens.surfaceRaised, in: RoundedRectangle(cornerRadius: DesignTokens.radiusLg))
                }
                .buttonStyle(.plain)
            }
            .padding(DesignTokens.gapMd)
        }
        .background(DesignTokens.surface)
        .toolbar {
            ToolbarItemGroup(placement: .topBarTrailing) {
                NavigationLink { StatsView(model: model) } label: { Image(systemName: "chart.bar") }
                    .accessibilityLabel("Statistics")
                NavigationLink { SettingsView(model: model) } label: { Image(systemName: "gearshape") }
                    .accessibilityLabel("Settings")
            }
        }
        .navigationDestination(isPresented: $playing) { BoardView(model: model) }
    }

    /// The Ninefold mark: a 3×3 box with 1, 5 and 9 on its diagonal.
    private var mark: some View {
        Grid(horizontalSpacing: 1, verticalSpacing: 1) {
            ForEach(0..<3, id: \.self) { r in
                GridRow {
                    ForEach(0..<3, id: \.self) { c in
                        Text(r == c ? "\(r * 4 + 1)" : " ")
                            .font(.system(size: DesignTokens.textLg, weight: DesignTokens.weightGiven, design: .rounded))
                            .foregroundStyle(r == 1 && c == 1 ? DesignTokens.accentStrong : DesignTokens.ink)
                            .frame(width: 30, height: 30)
                            .background(r == 1 && c == 1 ? DesignTokens.accentSoft : DesignTokens.surfaceRaised)
                    }
                }
            }
        }
        .background(DesignTokens.border)
        .clipShape(RoundedRectangle(cornerRadius: DesignTokens.radiusLg))
        .overlay(RoundedRectangle(cornerRadius: DesignTokens.radiusLg).stroke(DesignTokens.borderStrong, lineWidth: 3))
    }
}
