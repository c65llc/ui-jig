import SwiftUI

/// The digits 1 to 9 in one row, each with how many are left to place.
struct KeypadView: View {
    @ObservedObject var model: GameModel
    let tokens: DesignTokens

    var body: some View {
        HStack(spacing: DesignTokens.gapXs) {
            ForEach(1...9, id: \.self) { d in
                let key = ComponentContracts.Key.resolved(digit: d, remaining: model.remaining(d))
                Button { press(key) } label: {
                    VStack(spacing: 0) {
                        Text("\(key.digit)")
                            .font(.system(size: DesignTokens.textXl, weight: DesignTokens.weightStrong, design: .rounded))
                            .foregroundStyle(key.remaining == 0 ? DesignTokens.keyDoneInk : DesignTokens.keyInk)
                        Text(key.remaining > 0 ? "\(key.remaining)" : " ")
                            .font(.system(size: DesignTokens.textNote))
                            .foregroundStyle(DesignTokens.keyCountInk)
                    }
                    // Nine keys share the row: key-target tall, as wide as the row allows.
                    .frame(maxWidth: .infinity, minHeight: tokens.keyTarget)
                    .background(DesignTokens.keyBg, in: RoundedRectangle(cornerRadius: tokens.keyRadius))
                }
                .buttonStyle(.plain)
                .accessibilityLabel("\(d), \(key.remaining) left")
            }
        }
    }

    private func press(_ key: ComponentContracts.Key) {
        model.enter(key.digit)
        if model.settings.haptics { UIImpactFeedbackGenerator(style: .light).impactOccurred() }
    }
}
