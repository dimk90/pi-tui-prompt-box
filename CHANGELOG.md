# Changelog

## [0.3.2] - 06.12.2026

### Fixed
* `[ui]` Fix chat message rows hidden by Pi's terminal prompt marks.


## [0.3.1] - 30.11.2026

### New
* `[ui]` Draw the box with lines and no background on the Linux native console (`TERM=linux`).
* `[config]` Add the `style` option to choose the box or the console style.


## [0.3.0] - 28.11.2026

### New
* `[config]` Add the `userMessageIndent` option to move user message boxes right.

---

<img alt="v0.9.0 icons demo" width="800" src="https://media.githubusercontent.com/media/dimk90/pi-tui-prompt-box/91505398fbf379576202b4978edff7535d375c55/doc/images/user-message-indent.gif" />


## [0.2.0] - 18.11.2026

### New
* `[ui]` Draw user messages in the chat as prompt boxes with the box background.
* `[ui]` Color the accent bar of each user message with its prompt's thinking level.
* `[ui]` Hide Pi's `Thinking level` chat status -> the boxes show the level by color.
* `[config]` Add the `userMessageBoxes` option to keep Pi's own user messages.


## [0.1.1] - 12.11.2026

### New
* `[ui]` Show the routed model of a virtual model in the status line, not in the footer.
* `[ui]` Color the routed thinking level and the busy indicator with that level's color.

## [0.1.0] - 11.11.2026

### New
* `[ui]` Replace the prompt editor with a filled box and an inner status line.
* `[ui]` Take the accent bar and status line colors from the current Pi theme.
* `[ui]` Show `Bash` in the status line for `!` input, `Bash (no context)` for `!!`.
* `[ui]` Indent Pi's footer by the box margin so it starts in the same column as the box.
* `[ui]` Remove the model and provider from Pi's built-in footer -> the box shows them.
* `[ui]` Show Pi's busy indicators in the status line, including retry and compaction.
* `[ui]` Show only the spinner for Pi's default `Working` message.
* `[ui]` Indent the chat, queued messages, and widgets by the box margin.
* `[ui]` Keep the chat clear of Pi's fullscreen `auto` scrollbar; box and footer align.
* `[ui]` Align the autocomplete item text with the input text.
* `[ui]` Map mouse clicks on the box to the input text and the autocomplete list.
* `[ui]` Indent selectors and extension dialogs shown in place of the box like the chat.
* `[ui]` Show Pi's scroll indicators as `N ↑` / `N ↓` in the box padding rows.
* `[ui]` Apply Pi's editor `paddingX` setting to the box margins, not the text padding.
* `[ui]` Show `thinking off` in the status line; hide the level for non-reasoning models.
* `[ui]` Derive the box background from the terminal background instead of a fixed gray.


## [0.0.1] - 01.11.2026

🌱 Proof-of-Concept implementation.
