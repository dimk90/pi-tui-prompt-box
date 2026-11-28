#!/usr/bin/env bash
#
# s-vhs recording of the `userMessageIndent` option: two prompts sent with
# different thinking levels on camera, each drawn in the chat as a prompt box
# moved right of the prompt box, then the chat is scrolled up to each of them.
#
# Produces user-message-indent.gif next to this script.
#

SCRIPT_DIR=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)
REPO_ROOT=$(cd -- "$SCRIPT_DIR/../.." && pwd)

# pi is started as `pi -e .`, so the recorded shell has to sit in the repo root
cd "$REPO_ROOT" || exit 1

# shellcheck disable=SC1090
source <(curl -fsSL https://dimk90.github.io/s-vhs/v0.7.1) && wait "$!" || exit 1


## Constants


# The demo provider never calls a real model, so every take is the same
PI_COMMAND='pi -e . -e ./demo/demo-provider.ts --model rubber-duck/quack-mini'
PI_COMMAND+=' --thinking off'
PI_COMMAND+=' --no-extensions --no-skills --no-prompt-templates --no-context-files'
PI_COMMAND+=' --no-session --offline'
PI_COMMAND+=' --use-theme dark'

# Extension configuration with the option this recording shows
CONFIG='{ "userMessageIndent": 20 }'

# Pi's one-line transcript scroll has no default key, so F11 is bound to it
KEYBINDINGS='{ "tui.altScreen.lineUp": "f11" }'

# Seconds between two one-line scroll steps
SCROLL_STEP_DELAY=0.04


## Helpers


# Types prompt $1 on camera, sends it and waits for the reply, which quotes it
send_prompt() {
    local prompt=$1

    Type "$prompt"
    Enter
    Wait "You said: $prompt" 30
    Wait 'That usually fixes it' 30
}


## Configuration


Require 'pi'

# A throwaway agent directory keeps the user's settings out of the recording
# and holds the extension configuration and the scroll keybinding
AGENT_DIR=$(mktemp -d) || exit 1
Finally 'rm -rf "$AGENT_DIR"'
printf '%s\n' "$KEYBINDINGS" > "$AGENT_DIR/keybindings.json"
mkdir -p "$AGENT_DIR/extensions"
printf '%s\n' "$CONFIG" > "$AGENT_DIR/extensions/pi-tui-prompt-box.json"
Env 'PI_CODING_AGENT_DIR' "$AGENT_DIR"

# The recording lives next to the GIF it produces
SetOutput "$SCRIPT_DIR/user-message-indent.gif"

SetCols 80
SetRows 16
SetFontSize 28
SetFontFamily 'Iosevka Term'
SetTheme 'asciinema'
SetTypingSpeed 0

# The GIF is committed to the repository, so shrink it losslessly
SetOptimize 'on'

Start


## Recording


# Bring pi up off camera, so the GIF opens on an idle TUI
Run "$PI_COMMAND"
Wait 'thinking off'

send_prompt 'No need to think, just do it'

# shift+tab cycles off, minimal, low, medium
Key 'BTab' 3
Wait '· medium'

send_prompt 'Now give it some thought'

Show

Sleep 2

# Scroll up to each prompt, from the last one to the first one
Key 'F11' 16 "$SCROLL_STEP_DELAY"   # medium
Sleep 3

Key 'F11' 18 "$SCROLL_STEP_DELAY"   # off
Sleep 3


Render
