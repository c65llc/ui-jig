import SwiftUI

/// One of the 81 cells: a given, an entry, pencil marks or nothing, in one of
/// the highlight states ComponentContracts.Cell names.
struct CellView: View {
    let cell: ComponentContracts.Cell
    let notes: Int
    let flashing: Bool
    let tokens: DesignTokens

    var body: some View {
        ZStack {
            background
            if cell.highlight == .peer { DesignTokens.cellPeerVeil }
            if flashing { DesignTokens.cellSolvedBg.transition(.opacity) }
            if cell.digit != 0 {
                Text("\(cell.digit)")
                    .font(.system(size: tokens.cellDigitSize, weight: cell.given ? DesignTokens.weightGiven : DesignTokens.weightEntry, design: .rounded))
                    .monospacedDigit()
                    .foregroundStyle(ink)
                    .transition(.scale(scale: 0.6).combined(with: .opacity))
            } else if notes != 0 {
                pencilMarks
            }
        }
        .animation(.timingCurve(DesignTokens.easePop.x1, DesignTokens.easePop.y1, DesignTokens.easePop.x2, DesignTokens.easePop.y2,
                                duration: DesignTokens.motionSettle), value: cell.digit)
        .accessibilityElement()
        .accessibilityLabel(cell.digit == 0 ? "Empty" : "\(cell.digit)\(cell.given ? ", given" : "")")
        .accessibilityAddTraits(cell.highlight == .selected ? .isSelected : [])
    }

    private var background: Color {
        switch cell.highlight {
        case .selected: DesignTokens.cellSelectedBg
        case .match: DesignTokens.cellMatchBg
        case .conflict: DesignTokens.cellConflictBg
        case .hint: DesignTokens.cellHintBg
        case .solved: DesignTokens.cellSolvedBg
        case .none, .peer: DesignTokens.cellBg
        }
    }

    private var ink: Color {
        if cell.highlight == .conflict { return DesignTokens.cellConflictInk }
        return cell.given ? DesignTokens.cellGivenInk : DesignTokens.cellEntryInk
    }

    private var pencilMarks: some View {
        Grid(horizontalSpacing: 0, verticalSpacing: 0) {
            ForEach(0..<3, id: \.self) { r in
                GridRow {
                    ForEach(1...3, id: \.self) { c in
                        let d = r * 3 + c
                        Text(notes & (1 << d) != 0 ? "\(d)" : " ")
                            .font(.system(size: DesignTokens.cellNoteSize, design: .rounded))
                            .foregroundStyle(DesignTokens.cellNoteInk)
                            .frame(maxWidth: .infinity, maxHeight: .infinity)
                    }
                }
            }
        }
        .padding(2)
    }
}
