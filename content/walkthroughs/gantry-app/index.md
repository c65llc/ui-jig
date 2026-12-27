---
title: Review a build in the Gantry app
description: Review Ninefold’s first build in the Gantry app. Read the rulings, open the design pass, compare captures, flag what differs as a defect, and amend a ruling when the answer changes.
order: 4
cover:
  image: /walkthroughs/gantry-app/compare.webp
  tools: [gantry]
  alt: "The Compare view with the board in the light and dark appearances side by side."
  kind: GUI walkthrough
---

**[Open Ninefold in Gantry](https://gantry.uijig.com/app/?demo=sudoku#/ledger)** · Demo edits stay in this tab. Open the downloaded folder to save to disk or share changes between tools.

Everything here happens in the Gantry app: the [desktop app](https://gantry.uijig.com/guides/desktop/) or the same app in your browser at [gantry.uijig.com/app/](https://gantry.uijig.com/app/). Each record it writes is a Markdown file under `docs/design/`, the same files `gantry new` and `gantry amend` write.

## Read the ledger

[Download Ninefold](/sudoku-example.tar.gz), the sudoku game from [Build a game for three platforms](/walkthroughs/sudoku/), unpack it, and open the folder. The **Ledger** lists every ruling with its status on each platform.

<figure class="shot">
  <a href="/walkthroughs/gantry-app/ledger.webp"><img src="/walkthroughs/gantry-app/ledger.webp" width="1400" height="880" alt="Gantry's ledger of Ninefold's twelve rulings, each with its status on iOS, Android and the web." loading="lazy" decoding="async"></a>
  <figcaption>One row per ruling, one column per platform. The conflict-is-red ruling has an open defect on the web.</figcaption>
</figure>

Open the **keypad** ruling: the current answer, a cell for each platform, the assertions that check it, and the evidence that cites it. Select a reference in the answer to see what it names, such as a token's value, without leaving the page.

<figure class="shot">
  <a href="/walkthroughs/gantry-app/ruling.webp"><img src="/walkthroughs/gantry-app/ruling.webp" width="1400" height="880" alt="The keypad ruling, with its current answer, a cell per platform, its assertions and the evidence that cites it." loading="lazy" decoding="async"></a>
  <figcaption>References such as @component:key and @screen:play.board#keypad point into Airframe and Starboard, and lint checks that they resolve.</figcaption>
</figure>

## Open the design pass

A design pass is one review of a build. Choose **Passes** and open **001 First playable build**: its account, the rulings it checked, the defect it found, and every frame it captured.

<figure class="shot">
  <a href="/walkthroughs/gantry-app/pass.webp"><img src="/walkthroughs/gantry-app/pass.webp" width="1400" height="880" alt="Design pass 001, the first playable build, with the rulings it checked, the defect it found and its frames." loading="lazy" decoding="async"></a>
  <figcaption>Frames are screenshots stored as evidence, grouped by platform and appearance.</figcaption>
</figure>

## Compare captures

Choose **Compare** and pick two frames: the board in the light appearance and in the dark one. Switch between **Side by side**, **Split wipe** and **Onion skin**, and change the backdrop to see edges. **Pixel diff** needs two frames of the same size and appearance, such as one screen before and after a fix; for this pair it says why it is off.

<figure class="shot">
  <a href="/walkthroughs/gantry-app/compare.webp"><img src="/walkthroughs/gantry-app/compare.webp" width="1400" height="880" alt="The Compare view with the board in the light and dark appearances side by side." loading="lazy" decoding="async"></a>
  <figcaption>Gantry notes when the two frames differ in appearance or size.</figcaption>
</figure>

## Flag what differs

In the dark capture the keypad’s small count digits are hard to read. Select **Flag Discrepancy → Defect**. The New defect form opens with both frames ticked. Give it a title, say what is wrong, and pick the **unseen** class (nobody looked before it shipped) and **polish** severity, and tick the **keypad** ruling.

<figure class="shot">
  <a href="/walkthroughs/gantry-app/flag.webp"><img src="/walkthroughs/gantry-app/flag.webp" width="1400" height="880" alt="The New defect form opened from Compare, with both frames already ticked, the keypad ruling and the web platform." loading="lazy" decoding="async"></a>
  <figcaption>The preview at the bottom shows the file it will write before you file it.</figcaption>
</figure>

Select **File defect**. It appears on the **Defects** board as D-002, open, beside the defect the pass found.

<figure class="shot">
  <a href="/walkthroughs/gantry-app/filed.webp"><img src="/walkthroughs/gantry-app/filed.webp" width="1400" height="880" alt="The defect board with the new defect open beside the one the pass found." loading="lazy" decoding="async"></a>
  <figcaption>The board groups defects by status. Select one to read its account and frames in the Inspector, and to edit it. **Close** asks for the proof it owes: a gate check, a test or an amendment.</figcaption>
</figure>

## Amend the ruling

When the fix changes the rule itself, record why. Open the ruling and select **Amend this ruling**. Write a summary, choose what it replaces, the kind of change (**answer**, here) and who decided, then edit the answer and cells below it.

<figure class="shot">
  <a href="/walkthroughs/gantry-app/amend.webp"><img src="/walkthroughs/gantry-app/amend.webp" width="1400" height="880" alt="The form for amending the keypad ruling, which records why the answer changed." loading="lazy" decoding="async"></a>
  <figcaption>An amendment keeps the history: the ledger shows the current answer, and the ruling lists every change.</figcaption>
</figure>

Select **Save amendment**. If you change your mind, open the project menu and choose **Undo Amend Ruling**, or press Cmd+Z (Ctrl+Z on Windows and Linux). Once the amendment is staged or committed in git, the app offers to amend the ruling again instead.

<figure class="shot">
  <a href="/walkthroughs/gantry-app/undo.webp"><img src="/walkthroughs/gantry-app/undo.webp" width="1400" height="880" alt="The project menu open after the amendment, offering Undo Amend Ruling." loading="lazy" decoding="async"></a>
  <figcaption>Undo names the change it takes back.</figcaption>
</figure>

## Next

- [Review and close a defect](/walkthroughs/review/) does the same from the command line and closes the defect with a gate.
- Gantry’s [evidence guide](https://gantry.uijig.com/guides/evidence/) covers recording frames with Git LFS.
