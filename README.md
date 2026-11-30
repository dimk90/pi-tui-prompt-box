# pi-tui-prompt-box

<p align="center">
  <img width="456" src="https://media.githubusercontent.com/media/dimk90/pi-tui-prompt-box/e0ae300ca7aea2ed2d873e6c7d544951dc6b0564/doc/images/pi-tui-prompt-box.png" alt="pi-tui-prompt-box preview">
  <br>
  <a href="https://opensource.org/licenses/MIT"><img src="https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square" alt="License: MIT"></a>
  <a href="https://pi.dev/packages/pi-tui-prompt-box"><img src="https://img.shields.io/badge/Pi-Package-6366F1?style=flat-square" alt="Pi Package"></a>
  <a href="https://www.npmjs.com/package/pi-tui-prompt-box"><img src="https://img.shields.io/npm/v/pi-tui-prompt-box?style=flat-square&amp;logo=npm&amp;logoColor=white" alt="npm version"></a>
  <a href="https://discord.com/channels/1456806362351669492/1457744485428629628/threads/1576345710071128174"><img src="https://img.shields.io/static/v1?label=%20&message=Community&color=5865F2&labelColor=555&style=flat-square&logo=discord&logoColor=white" alt="Discord Community"></a>
</p>

<br>

An alternative style for the prompt input in [Pi](https://pi.dev): a filled
prompt box with the model, thinking level, and busy indicator inside.

Your messages in the chat are drawn as the same boxes, which is
[optional](#configuration). Other TUI components are only moved to line up
with the prompt box. Their content and styling stay unchanged.

It is a building block, not a full theme: combine it with your favorite footer,
completion menu, or any other styling extension.

## Demo: `Mode Colors`

The accent bar and spinner colors show the selected thinking level:

![Demo: Mode Colors](https://media.githubusercontent.com/media/dimk90/pi-tui-prompt-box/223e886159cc7ceac90eea2b22c776daef77c19b/doc/images/outline-color.gif)

## Demo: `Message Colors`

Each message in the chat keeps the color of the thinking level it was sent with:

![Demo: Message Colors](https://media.githubusercontent.com/media/dimk90/pi-tui-prompt-box/442bc8dc44b4e230bd6f958024ac963476a8cc39/doc/images/user-messages.gif)

## Demo: `Message Indent`

Set [`userMessageIndent`](#configuration) to move your messages right, for a
messenger-like look:

![Demo: Message Indent](https://media.githubusercontent.com/media/dimk90/pi-tui-prompt-box/91505398fbf379576202b4978edff7535d375c55/doc/images/user-message-indent.gif)

## Install

```bash
pi install npm:pi-tui-prompt-box
```

## What It Changes

- Moves the chat, widgets, dialogs, and footer right so they line up with the
  prompt box.

- Removes the model, provider, and thinking level from the default footer, as the
  prompt box already shows them. Custom footers stay unchanged.

- Moves Pi's busy indicator (spinner and message) into the prompt box. Custom
  spinner widgets stay unchanged.

- Draws your messages in the chat as prompt boxes, colored by the thinking level
  they were sent with, and hides Pi's `Thinking level` chat status. This is
  [optional](#configuration).

## Configuration

Save overrides in `~/.pi/agent/extensions/pi-tui-prompt-box.json` and run `/reload`.

```jsonc
{
  // Draw user messages in the chat as boxes and hide Pi's thinking level status.
  "userMessageBoxes": true,
  // Add this many columns to the left of each box when userMessageBoxes is on.
  "userMessageIndent": 0
}
```

## Context Footprint

None. The extension only changes the terminal UI: it adds no tools, prompt
sections, or messages to the model context.

## My Other Stuff

📌 [S-VHS](https://github.com/dimk90/s-vhs) - A terminal recorder used to create the demo GIFs.

📌 [pi-context-view](https://github.com/dimk90/pi-context-view) - Pi extension to visualize context usage and inspect its hidden parts.

## License

[MIT](https://github.com/dimk90/pi-tui-prompt-box/blob/master/LICENSE)
