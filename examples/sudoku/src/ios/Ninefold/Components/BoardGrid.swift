import SwiftUI

/// The 9×9 board: nine boxes on the frame colour, hairlines between cells.
struct BoardGrid: View {
    @ObservedObject var model: GameModel
    let tokens: DesignTokens

    var body: some View {
        if let s = model.state {
            let conflicts = model.settings.showConflicts ? Sudoku.conflicts(s.grid) : []
            let peers = model.settings.highlightPeers ? Set(Sudoku.peers[s.selected]) : []
            let selectedDigit = s.grid[s.selected]
            Grid(horizontalSpacing: DesignTokens.boardFrameWidth, verticalSpacing: DesignTokens.boardFrameWidth) {
                ForEach(0..<3, id: \.self) { band in
                    GridRow {
                        ForEach(0..<3, id: \.self) { stack in
                            box(band * 3 + stack, s, conflicts: conflicts, peers: peers, selectedDigit: selectedDigit)
                        }
                    }
                }
            }
            .padding(DesignTokens.boardFrameWidth)
            .background(DesignTokens.boardFrame)
            .clipShape(RoundedRectangle(cornerRadius: tokens.boardRadius))
            .aspectRatio(1, contentMode: .fit)
            .frame(maxWidth: tokens.boardMax)
            .accessibilityElement(children: .contain)
            .accessibilityLabel("Sudoku board")
        }
    }

    private func box(_ b: Int, _ s: GameState, conflicts: Set<Int>, peers: Set<Int>, selectedDigit: Int) -> some View {
        Grid(horizontalSpacing: DesignTokens.boardLineWidth, verticalSpacing: DesignTokens.boardLineWidth) {
            ForEach(0..<3, id: \.self) { r in
                GridRow {
                    ForEach(0..<3, id: \.self) { c in
                        let i = (b / 3 * 3 + r) * 9 + (b % 3) * 3 + c
                        CellView(cell: .resolved(digit: s.grid[i], given: s.puzzle[i] != 0,
                                                 highlight: highlight(i, s, conflicts, peers, selectedDigit)),
                                 notes: s.notes[i], flashing: model.flash.contains(i), tokens: tokens)
                            .aspectRatio(1, contentMode: .fit)
                            .contentShape(Rectangle())
                            .onTapGesture { model.select(i) }
                    }
                }
            }
        }
        .background(DesignTokens.boardLine)
    }

    private func highlight(_ i: Int, _ s: GameState, _ conflicts: Set<Int>, _ peers: Set<Int>, _ digit: Int) -> ComponentContracts.Cell.HighlightValue {
        if conflicts.contains(i) { return .conflict }
        if i == s.hintCell { return .hint }
        if i == s.selected { return .selected }
        if digit != 0 && s.grid[i] == digit { return .match }
        return peers.contains(i) ? .peer : .none
    }
}
