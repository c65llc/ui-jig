---
title: Set up your coding agent for UI Jig
description: Give Claude Code, Codex, Cursor, Copilot, Gemini or Aider all three tools in one project. Install the commands, the skills and the MCP servers, add the checks that run after every edit, and make sure the agent can see them.
order: 14
cover:
  image: /walkthroughs/agents/setup.webp
  tools: [uijig, airframe, starboard, gantry]
  alt: "A terminal installing the skills of Airframe, Starboard and Gantry for Claude Code in the Greenhouse project: four, four and six skills written."
  kind: Agent guide
---

Airframe, Starboard and Gantry are each built to be used by a coding agent. Each one ships:

- **a command**, `airframe`, `starboard` or `gantry`, which the agent runs like you would, with JSON output and stable rule IDs it can act on;
- **skills**, short runbooks that tell the agent which files to read, what to change and which checks to run after every edit;
- **an MCP server**, `<tool> mcp`, which gives the agent typed tools to read one record at a time and to preview each edit before it writes it.

This guide sets up all three in one repository, for whichever agent you use, in about fifteen minutes. It uses Greenhouse, the plant-care app from [the end-to-end walkthrough](/walkthroughs/end-to-end/), so you can follow along: [download it](/greenhouse-example.tar.gz), unpack it and open a terminal in its folder. The [next walkthrough](/walkthroughs/agents-end-to-end/) then makes a whole change with the agent.

If you use only one of the tools, its own site has the same steps in more depth: [Airframe](https://airframe.uijig.com/agents/get-started/), [Starboard](https://starboard.uijig.com/agents/get-started/) and [Gantry](https://gantry.uijig.com/agents/get-started/).

## 1. Install the three commands

The quickest way is the desktop apps: download each from its site ([Airframe](https://airframe.uijig.com/#download), [Starboard](https://starboard.uijig.com/#download), [Gantry](https://gantry.uijig.com/#download)) and choose **Install Command Line Tools…** in each, from the app's own menu on macOS or the **Help** menu on Windows and Linux. Each app keeps its command up to date when it updates itself.

With Go 1.27 or later you can install all three from a terminal instead:

```sh
go install github.com/c65llc/airframe/cmd/airframe@latest
go install github.com/c65llc/starboard/cmd/starboard@latest
go install github.com/c65llc/gantry/cmd/gantry@latest
```

Open a new terminal and check that each one runs:

```sh
airframe version
starboard version
gantry version
```

The agent runs the same commands, so they must be on the `PATH` it starts with. Start a terminal agent (Claude Code, Codex, Gemini CLI, Aider) from a new terminal, and restart an editor (Cursor, VS Code) after installing. Then check the project is clean before the agent touches it:

```sh
airframe lint --strict
starboard lint --strict
gantry lint --strict
```

Each prints its findings, or a clean summary, and exits 0.

## 2. Install the skills

Each tool writes its skills where your agent looks for them. Run all three from the project root:

```sh
airframe skills install
starboard skills install
gantry skills install
```

Each detects the agents the project already uses from what is at the root, and installs for each one. Greenhouse with a `.claude/` folder gets Claude Code skills:

<figure class="shot">
  <a href="/walkthroughs/agents/setup.webp"><img src="/walkthroughs/agents/setup.webp" width="1600" height="1000" alt="The three skills install commands, each detecting claude-code and writing its skills under .claude/skills: four for Airframe, four for Starboard and six for Gantry." loading="lazy" decoding="async"></a>
  <figcaption>Fourteen skills in all: one folder each under <code>.claude/skills/</code>.</figcaption>
</figure>

When nothing is detected, or you want another agent too, name it with `--agent`. Each tool detects the same way:

| Agent | Detected from | Skills go to |
| --- | --- | --- |
| Claude Code (`claude-code`) | `.claude/` | `.claude/skills/<name>/SKILL.md` |
| Cursor (`cursor`) | `.cursor/` | `.cursor/commands/<name>.md` |
| GitHub Copilot (`copilot`) | `.github/copilot-instructions.md` or `.github/prompts/` | `.github/prompts/<name>.prompt.md` |
| Codex (`codex`) | `AGENTS.md` | a section of `AGENTS.md` |
| Gemini CLI (`gemini`) | `GEMINI.md` | a section of `GEMINI.md` |
| Aider (`aider`) | `CONVENTIONS.md` | a section of `CONVENTIONS.md` |

For example, to add Codex:

```sh
airframe skills install --agent codex
starboard skills install --agent codex
gantry skills install --agent codex
```

The three tools share `AGENTS.md` without stepping on each other: each owns one section, between its own `<!-- airframe:skills:start -->` and `<!-- airframe:skills:end -->` lines (and the same for `starboard` and `gantry`), and never touches anything outside it. Your own instructions above, below or between the sections are safe.

All fourteen skills in one file is a lot of text, close to 90 KB. Codex reads only the first part of `AGENTS.md` by default (its `project_doc_max_bytes` setting), so raise that limit in `~/.codex/config.toml`, or install for Codex only the tools you use there.

### What the skills do

| Tool | Skill | The agent uses it when |
| --- | --- | --- |
| Airframe | `airframe` | it styles anything: find the token for the role, check the file may read it, keep tokens built and lint-clean |
| | `airframe-add-token` | it adds a token or changes one's value, tier or modes |
| | `airframe-component` | it adds or changes a component in the inventory |
| | `airframe-adopt` | it brings Airframe into an existing app |
| Starboard | `starboard` | it reads or edits screens, regions or flows |
| | `starboard-propose` | you plan a new or changed screen, region or flow |
| | `starboard-implement` | it builds proposed screens on one platform |
| | `starboard-adopt` | it brings Starboard into an existing app |
| Gantry | `gantry` | it is about to change UI: read the ruling, its platform cell, the primer and open defects |
| | `gantry-pass` | it runs a design pass over screenshots |
| | `gantry-file` | a screenshot or report disagrees with a ruling |
| | `gantry-close` | a fix has landed and a defect can close |
| | `gantry-amend` | a ruling changes |
| | `gantry-adopt` | it brings an existing design ledger into Gantry |

You rarely have to name a skill. Ask for the change, and the agent picks the skill whose description fits.

Commit the skills, with each tool's lock file (`.airframe/skills.lock.json`, `.starboard/skills.lock.json`, `.gantry/skills.lock.json`), so everyone who clones the repository has the same skills.

## 3. Connect the MCP servers

Each tool prints the configuration for your agent, and never edits your settings itself:

```sh
airframe skills mcp claude-code
starboard skills mcp claude-code
gantry skills mcp claude-code
```

For Claude Code, put the three entries together in `.mcp.json` at the project root:

```json
{
  "mcpServers": {
    "airframe": { "type": "stdio", "command": "airframe", "args": ["mcp"] },
    "starboard": { "type": "stdio", "command": "starboard", "args": ["mcp"] },
    "gantry": { "type": "stdio", "command": "gantry", "args": ["mcp"] }
  }
}
```

Restart Claude Code in the project, approve the project's servers when it asks, and run `/mcp` to see all three connected. For the other agents, give `skills mcp` their name instead of `claude-code`: `cursor` (`.cursor/mcp.json`), `copilot` (`.vscode/mcp.json`, for agent mode in VS Code), `gemini` (`.gemini/settings.json`) or `codex` (`~/.codex/config.toml`). Each prints its own format and names its file. Aider has no MCP support; the skills work without it.

The servers run on your machine, as child processes of the agent. There is no network service, account or key. Between them they give the agent about forty tools, such as:

- `airframe_find`, `airframe_show` and `airframe_can_read` to find the right token and check a file may read it, and `airframe_token_set` to change one;
- `starboard_screen_get`, `starboard_query` and `starboard_render` to read screens and see wireframes, and `starboard_screen_set` and `starboard_flow_set` to change them;
- `gantry_ruling_for_platform` to read what a ruling says for one platform before changing that UI, and `gantry_defect_new` and `gantry_ruling_amend` to record what happened.

Every write tool takes `preview: true` first, which writes nothing and returns a diff of each file and the lint it would leave. The skills tell the agent to preview, check the diff, then write. Every result wraps your project's text in `<untrusted-data>`, so a screen title or a ruling cannot give the agent instructions.

### Read-only for CI and unattended agents

An agent that runs with nobody watching, such as a review bot or a CI job, must not be able to write. Add `--read-only`:

```sh
airframe skills mcp --read-only claude-code
starboard skills mcp --read-only claude-code
gantry skills mcp --read-only claude-code
```

The printed configuration then starts `<tool> mcp --read-only`, which leaves the write tools out entirely.

## 4. Check every edit

The skills already tell the agent to format and lint after each edit, and to keep going until lint is clean. A hook makes sure of it.

For Claude Code, each tool prints a `PostToolUse` hook:

```sh
airframe skills hooks claude-code
starboard skills hooks claude-code
gantry skills hooks claude-code
```

Merge the three into `.claude/settings.json`. Each hook only acts on its own tool's files, so they sit side by side:

```json
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Edit|Write|MultiEdit",
        "hooks": [
          { "type": "command", "command": "airframe hook claude-code" },
          { "type": "command", "command": "starboard hook claude-code" },
          { "type": "command", "command": "gantry hook claude-code" }
        ]
      }
    ]
  }
}
```

After each edit, the hook for that file's tool formats and lints the project. If lint fails, Claude Code is told what failed and fixes it before it carries on.

For every agent, add a git pre-commit hook so nothing broken is committed. Each tool prints its own with `<tool> skills hooks pre-commit`; together they come to:

```sh
#!/bin/sh
airframe fmt --check && airframe lint &&
starboard fmt --check && starboard lint &&
gantry fmt --check && gantry lint
```

Cursor, Copilot, Codex, Gemini and Aider have no edit hook. `<tool> skills hooks codex` (or `cursor`, `copilot`, `gemini`, `aider`) prints a short paragraph for the agent's instructions instead, saying what to run after an edit. Put it outside the tools' skills sections, so a later install leaves it alone.

## 5. Make sure it works

Commit what you have so far, so every change the agent makes shows up as a diff. Then start your agent in the project and ask it one question per tool:

> Which token should the due badge's text use, and which files read it?

> Which flows go through the plant screen?

> What does the watering-due ruling say for web, and are there open defects on it?

A set-up agent answers from the project: it names `due-badge-ink` and the CSS that reads it, the `water-a-plant` flow, and the ruling's web cell. If it greps around or guesses, check that the skills are where the table above says, and that `/mcp` (or your agent's equivalent) lists the three servers.

## Keep it up to date

When a tool updates, its skills may change to match new commands and rules. After an update, run `<tool> skills install` again. Files you have not edited are updated; a file you have edited is kept, and the new version goes to `.<tool>/pending/` for you to merge.

## Next

[Follow a change with an agent](/walkthroughs/agents-end-to-end/) uses this set-up to add a token, design and build a screen, and record the decision, with the agent doing the work and the three tools checking it at every step.
