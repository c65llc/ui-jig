import SwiftUI

/// A few mutually exclusive choices as chips; the chosen one fills.
struct ChipPicker<Value: Hashable>: View {
    let options: [(Value, String)]
    @Binding var selection: Value
    let tokens: DesignTokens

    var body: some View {
        HStack(spacing: DesignTokens.gapXs) {
            ForEach(options, id: \.0) { value, label in
                let on = value == selection
                Button { selection = value } label: {
                    Text(label)
                        .font(.system(size: DesignTokens.textSm, weight: DesignTokens.weightStrong))
                        .frame(maxWidth: .infinity, minHeight: tokens.chipTarget)
                        .foregroundStyle(on ? DesignTokens.chipOnInk : DesignTokens.chipInk)
                        .background(on ? DesignTokens.chipOnBg : DesignTokens.chipBg, in: Capsule())
                }
                .buttonStyle(.plain)
                .accessibilityAddTraits(on ? .isSelected : [])
            }
        }
    }
}
