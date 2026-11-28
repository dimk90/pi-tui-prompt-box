# Demo provider

`demo-provider.ts` is a fake Pi provider for demo recordings and manual
testing. It never calls a real model, so it costs no tokens and gives the same
replies every time.

It adds the provider `Rubber Duck` with one reasoning model, `Quack Mini`.
Every thinking level is available, from `off` to `max`, so you can check the
prompt box colors for each of them.

## Usage

From the repository root:

```bash
pi -e . -e ./demo/demo-provider.ts --model rubber-duck/quack-mini --no-extensions
```

To check a routed model, select `rubber-duck/auto` instead (`--model` or
`/model`). It is a virtual model, `Auto`, that sends every request to
`quack-mini` with the same thinking level. After the first reply, Pi's footer
shows the route, for example `auto • high → quack-mini • high`.

## Replies

Each reply quotes your prompt and adds a short markdown answer: a list and a
code block. Before the answer comes a thinking block. It is longer for higher
thinking levels, and there is none when thinking is `off`.

Words in the prompt change the reply:

| Word     | Reply                                                      |
| -------- | ---------------------------------------------------------- |
| `long`   | A long answer, to test scrolling.                          |
| `slow`   | Waits 5 seconds before streaming, to watch the busy state. |
| `error`  | Ends with a provider error.                                |
| `retry`  | Fails once with an `overloaded` error, so Pi retries it.   |
| `retryN` | Fails N times, for example `retry3`, then answers.         |

## Retries

Pi waits before each retry: 2, 4, then 8 seconds by default, and it retries
at most 3 times. So `retry3` shows the retry state for about 14 seconds, and
`retry4` ends with the error. With `slow`, each attempt also waits 5 seconds.


## Compaction

Pi asks the model for a summary when it compacts the context (`/compact`) or
summarizes a branch (`/tree`). The demo provider answers with a fixed summary
after 5 seconds, so you can watch Pi's indicator in the status line.

`/compact` keeps the last `compaction.keepRecentTokens` tokens (20000 by
default) and fails with `Nothing to compact` when the session is smaller.
Demo replies are short, so lower the limit for the demo model in
`~/.pi/agent/settings.json`:

```json
{
  "compaction": {
    "modelOverrides": {
      "rubber-duck/quack-mini": { "keepRecentTokens": 100 }
    }
  }
}
```

Then `/compact` works after two or three prompts. It may send two summary
requests, so the indicator can stay for about 10 seconds.
