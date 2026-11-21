
- [x] **Update to Pi 1.6.0**:
  - Update the three development pins, run `pnpm install` and `pnpm check`.
  - `Component.render()` now returns `readonly string[]`. Change the render signatures in `padComponent` (`src/ui/padded-containers.ts`), `boxUserMessage` and `hideWhile` (`src/ui/chat-messages.ts`) and `PaddedFooter` (`src/ui/padded-footer.ts`) to `readonly string[]`. Never change render output in place.
  - Fullscreen scrolling and text selection now reuse the last frame without a render. Check that the scrollbar padding and box margins stay right while scrolling in fullscreen.

- [ ] **Add mock to demo for compaction/retrying status visualization**:
  - [x] Implement mock first if possible - when spinner + message is visible.
  - [ ] Adjust spinner and message color.
  - [ ] Adust space between spinner and message.

- [ ] Editor padding setting:
  - It should add padding only to the left part of the prompt box.
  - Is should also pad in the same way the boxes for user messages in the session.
  - [ ] Add demo recording with padding?
