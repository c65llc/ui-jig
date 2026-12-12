---
id: selection-highlight
noun: Selection highlight
status: ruled
owner: system
cells:
  ios: The selected cell fills with cell-selected-bg; its row, column and box take cell-peer-veil; other cells with its digit fill with cell-match-bg.
  android: The selected cell fills with cell-selected-bg; its row, column and box take cell-peer-veil; other cells with its digit fill with cell-match-bg.
  web: The selected cell fills with cell-selected-bg; its row, column and box take cell-peer-veil; other cells with its digit fill with cell-match-bg. Highlight row, column and box in settings turns the veil off.
assertions:
  - {kind: unit-test, ref: peers are the row column and box, platform: web}
  - {kind: unit-test, ref: BoardTests.testPeersAreRowColumnAndBox, platform: ios}
  - {kind: unit-test, ref: GameTest.peersAreRowColumnAndBox, platform: android}
---

The veil is translucent (@token:cell-peer-veil) so it lays over a cell's own
state rather than replacing it, and the airframe invariants
`entry-digit-in-peer` and `given-digit-in-peer` hold digits legible through
it. @screen:settings.main#highlight-peers turns it off.
