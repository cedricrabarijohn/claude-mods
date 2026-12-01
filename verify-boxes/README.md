# verify-boxes

Ends Claude's work replies with a verification report, and draws each section of the report as a colored box in the transcript.

## Install

```
/plugin install verify-boxes --marketplace cedricrabarijohn/claude-mods
```

To install from a clone instead, see the [root README](../README.md#install-on-a-machine).

## The boxes

| Box | Color | Holds |
| --- | --- | --- |
| **✓ Checked** | green | What Claude saw directly: code it read, commands or tests it ran and their outcome. |
| **~ Inferred** | yellow | What Claude believes from evidence but did not see, with the reason for the belief. |
| **? Not checked** | red | What Claude did not verify and that could matter. |
| **→ Actions left** | cyan | What still has to happen for the task to be done, and who does each step. |

An empty section holds a single "- Nothing." bullet.
Replies with no work in them (pure questions, chit-chat) get no report.

## How it works

The mod is one hooks module, `hooks/register.tsx`, named in `hooks/hooks.json`. It registers two hooks:

1. `prompt.compose` adds a "Verification report" section to the system prompt. It tells Claude the four headings, their order and the rules for filling them.
2. `ui.render` on `AssistantMessage` passes the reply text to `parse()` in `hooks/parse.ts`.
   - `parse()` splits the text into plain markdown and boxes.
   - A box opens at a heading line such as `**✓ Checked**` and holds the list under it.
   - It closes at the next heading or at the first line that is not part of a list.
3. A reply with no boxes goes to the default renderer unchanged. Otherwise the text before the first box is drawn by the default renderer, and each box is drawn as a rounded border in its color.

A heading needs an icon, bold or a `#` to count. A bare "Checked" in a sentence stays prose.

## Develop

From the repo root:

```sh
claude plugin validate verify-boxes
claude plugin test verify-boxes
claude --plugin-dir verify-boxes   # run one session with the working copy
```

The tests live in `hooks/register.test.tsx`.
After editing an installed copy, run `/reload-plugins` in an open session.
