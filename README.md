# claude-mods

Personal Claude Code mods, packaged as one local plugin marketplace.

## Mods

| Mod | What it does |
| --- | --- |
| [`verify-boxes`](verify-boxes/) | Asks Claude to end work replies with a **✓ Checked / ~ Inferred / ? Not checked / → Actions left** report, and draws each section as a colored box (green, yellow, red, cyan) in the transcript. |

## Install on a machine

Clone the repo anywhere, then register the clone as a marketplace and install the mods:

```sh
git clone git@github.com:cedricrabarijohn/claude-mods.git
cd claude-mods
claude plugin marketplace add "$PWD"
claude plugin install verify-boxes@claude-mods
```

A marketplace added from a folder is read from that folder directly, so keep the clone where it is.
After a `git pull`, run `/reload-plugins` in an open session to pick up changes.

A machine can also install from GitHub without cloning:

```
/plugin install verify-boxes --marketplace cedricrabarijohn/claude-mods
```

## Develop

```sh
claude plugin validate verify-boxes
claude plugin test verify-boxes
claude --plugin-dir verify-boxes   # run one session with the working copy
```

## Layout

```
.claude-plugin/marketplace.json   lists every mod folder
<mod>/.claude-plugin/plugin.json
<mod>/hooks/hooks.json    names the hooks module
<mod>/hooks/register.tsx  the mod's code
```
