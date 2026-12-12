import SwiftUI

/// The filled primary pill; one per screen.
struct PrimaryButtonStyle: ButtonStyle {
    let tokens: DesignTokens
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.system(size: DesignTokens.textMd, weight: DesignTokens.weightStrong))
            .frame(maxWidth: .infinity, minHeight: tokens.buttonTarget)
            .foregroundStyle(DesignTokens.buttonInk)
            .background(DesignTokens.buttonBg, in: RoundedRectangle(cornerRadius: DesignTokens.buttonRadius))
            .opacity(configuration.isPressed ? 0.85 : 1)
    }
}

/// A quiet action: the label alone, in the accent.
struct QuietButtonStyle: ButtonStyle {
    let tokens: DesignTokens
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.system(size: DesignTokens.textMd, weight: DesignTokens.weightStrong))
            .frame(maxWidth: .infinity, minHeight: tokens.buttonTarget)
            .foregroundStyle(DesignTokens.buttonQuietInk)
            .opacity(configuration.isPressed ? 0.6 : 1)
    }
}
