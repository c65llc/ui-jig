import SwiftUI

/// The game clock in the navigation bar.
struct TimerLabel: View {
    let seconds: Int
    let paused: Bool

    var body: some View {
        Text(formatTime(seconds))
            .font(.system(size: DesignTokens.textMd))
            .monospacedDigit()
            .foregroundStyle(paused ? DesignTokens.timerPausedInk : DesignTokens.timerInk)
            .accessibilityLabel("Time \(formatTime(seconds))")
    }
}
