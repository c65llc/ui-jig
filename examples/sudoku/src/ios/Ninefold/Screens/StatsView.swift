import SwiftUI

/// home.stats: played, solved, best and streak for each difficulty.
struct StatsView: View {
    @ObservedObject var model: GameModel

    var body: some View {
        List(Difficulty.allCases) { level in
            let s = model.stats[level] ?? LevelStats()
            Section(level.label) {
                HStack {
                    figure("Played", "\(s.played)")
                    figure("Solved", s.played > 0 ? "\(100 * s.solved / s.played)%" : "–")
                    figure("Best", s.best.map(formatTime) ?? "–")
                    figure("Streak", "\(s.streak)")
                }
            }
        }
        .navigationTitle("Statistics")
    }

    private func figure(_ label: String, _ value: String) -> some View {
        VStack(alignment: .leading) {
            Text(label).font(.system(size: DesignTokens.textSm)).foregroundStyle(DesignTokens.inkMuted)
            Text(value).font(.system(size: DesignTokens.textLg, weight: DesignTokens.weightStrong, design: .rounded)).monospacedDigit()
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }
}
