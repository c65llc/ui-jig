---
id: given-and-entered
noun: Given and entered digits
status: ruled
owner: system
cells:
  ios: A given digit is bold in cell-given-ink; a digit the player entered is regular weight in cell-entry-ink.
  android: A given digit is bold in cell-given-ink; a digit the player entered is regular weight in cell-entry-ink.
  web: A given digit is bold in cell-given-ink; a digit the player entered is regular weight in cell-entry-ink.
assertions:
  - {kind: unit-test, ref: given digits cannot be changed, platform: web}
  - {kind: unit-test, ref: BoardTests.testGivenDigitIsLocked, platform: ios}
  - {kind: unit-test, ref: GameTest.givenDigitIsLocked, platform: android}
---

The player has to tell at a glance which digits are the puzzle and which are
theirs, because only theirs can be wrong. @component:cell draws a given in
@token:cell-given-ink at @token:weight-given and an entry in
@token:cell-entry-ink at @token:weight-entry. Weight carries the difference
as well as colour, so it survives a colour-blind eye and greyscale.
On @screen:play.board the board is @screen:play.board#board.
