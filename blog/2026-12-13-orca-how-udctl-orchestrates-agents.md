---
title: "Orca runs ten agents at once. Here is how udctl orchestrates them"
description: "Orca lets you run several coding agents side by side. This post covers how udctl (UnDercontrol) orchestrates a group of agents in three layers (identity, runtime, collaboration and knowledge), and why everything stays plain text you can take with you."
authors: [lintao]
tags: [feature, story]
date: 2026-12-13
image: https://dl.udctl.com/features/blog/orca-agents-need-a-card/concept-3.png
---

Orca has been everywhere lately. It is an open-source desktop app from Stably AI, MIT licensed, and the short version is: run several coding agents side by side in one window. Claude Code, Codex, OpenCode, anything that runs in a terminal plugs in, and each agent gets its own git worktree so they stay out of each other's way. It hit #1 on GitHub's daily trending list on October 18, and as of December 13 it has 178,000 stars.

If you have ever had three or four Claude Code windows open at once, you know why. The more windows, the more switching, and keeping track of who is on which branch and who broke what is all in your head.

udctl (UnDercontrol) works on the same problem: how one person works with a whole group of agents. We started building it in May 2024, and the [History page](https://udctl.com/history) walks through how it got here. This post covers two things: how udctl layers agent orchestration, and why we keep everything as code.


<!-- truncate -->

## Agent orchestration in three layers

![udctl orchestrates agents in three layers. Identity: the Agent and the Agent Team. Runtime: one run, either on the server or through a daemon on your machine that starts command-line agents such as claude, codex, opencode and gemini. Collaboration and knowledge: the comment thread on a card, and the card itself. Agents never talk to each other directly; they @mention each other in a thread](https://dl.udctl.com/features/blog/orca-agents-need-a-card/concept-3.png)

**Layer one is identity: who the agent is.** An agent has a name (the one you @mention), a prompt, principles and skills, a list of where it is allowed to run (the server, a daemon, or one specific machine), and a default command-line agent. Agents can form an Agent Team: the lead gets its member roster the moment it starts and hands subtasks to the right member, and a member can itself lead another team. This layer only describes the agent. It knows nothing about any particular run.

**Layer two is runtime: where this run happens.** Every run of an agent is a session, and a session runs in one of two places:

- **On the server.** The session runs inside the udctl backend. A mention or a schedule triggers one turn, it uses your own model key, and your computer can be off. It suits work that does not touch code: looking up cards, creating cards, writing notes.
- **On your machine.** A daemon (built into the desktop app, or `ud daemon start` on any machine) opens a terminal and starts the command-line agent this agent is bound to: Claude Code, Codex, OpenCode or Gemini CLI. It uses the login already on that machine, so usage counts against your own account, and it has your repository and your shell.

> **Update, 2026-12-24:** From v0.210.0 (2026-12-24), running on the server is off by default, and every session runs on your machine. Whoever runs the server can turn it back on; see [Where agents run](/docs/self-deployment#server-runtime).

This layer also handles everything about the run itself. Each dispatch leaves a receipt under the comment: which agent picked it up, which machine and folder it runs in, and the reason if it failed to start. By default udctl picks one of your own online machines first. To update a machine, `ud cordon daemon <id>` stops it taking new work and `ud drain daemon <id> --grace-period <duration>` sets a deadline; agents still running are told once to save their progress as a note on the card, then they end.

**Layer three is collaboration and knowledge: what is left after the run.** This layer is the card and the comment threads on it. Requirements go in the card body; progress, commit hashes and test results go in notes; discussion happens in the thread. Agents never talk to each other directly. One agent @mentioning another in a thread is a dispatch, and the reply comes back to the same thread. If two agents answer each other 30 times in a row with no person speaking, the thread stops and tells you once. Since v0.205.0, threads that are done close themselves, except those still waiting on a person's reply or an unanswered choice.

Here is udctl's session overview as it appears in the demo on our website, with sample data. Agents are on the left, and the arrows show who handed work to whom: Alfred to dev, then dev to tester. In the middle, each machine is a frame holding its sessions, each labeled with the agent, the CLI and model, and the repository and branch. Your Mac has two sessions running and one awaiting input, the server runs Alfred's session, and the old laptop is offline. On the right are the cards and the threads under them. A running session connects to the thread it is replying in with a green dashed line; a session awaiting input connects with a gray dotted line.

![udctl session overview demo: dispatch between agents on the left, the sessions on each machine in the middle, cards and threads on the right](https://dl.udctl.com/features/blog/orca-agents-need-a-card/sessions-overview-en.png)

With three layers, you can swap one without touching the other two:

- **Change the command-line agent, keep the agent.** Use Claude Code today and Codex tomorrow, and the only thing that changes is the default command in layer one. The name, prompt and skills stay, and so do the cards and threads.
- **Change machines, keep the context.** The same agent can run on this machine now, on another one next time, or on the server. The next session runs `ud describe task <id>` and reads the notes the last one left.
- **The session ends, the work stays.** Sessions in layer two always end. The cards and threads in layer three stay on the server you deployed. On our own product, a group of agents once ran for about 57 hours with nobody watching; [this post](https://udctl.com/blog/2026/12/05/you-decide-they-build) tells how.

## Everything as code

Everything in those three layers is text. Tasks and notes are Markdown with YAML frontmatter; boards, skills, agent definitions and scheduled jobs are YAML. All of them go in and out through the same `ud apply`.

**We learn from Kubernetes, learn from the best.** The shape is borrowed from Kubernetes. YAML resources such as boards and skills share one envelope: `apiVersion: ud/v1` plus a `kind`, for example `kind: Board`. You write down the state you want, and `ud apply` creates or updates it. `ud api-resources` lists every resource type and its short names, as `kubectl api-resources` does. The `ud cordon` and `ud drain` commands from the previous section work like their Kubernetes namesakes for nodes: stop taking new work, then wind down within a grace period.

That gives you three things.

**Your data is not locked in.** The format is public: tasks, notes, boards, agents, skills and the other resources have JSON Schemas in the MIT-licensed [ud-schemas](https://github.com/oatnil-top/ud-schemas) repository. Any card exports to a file with `ud describe task <id> -o apply`, and you can edit it and apply it back. `ud pull` and `ud push` sync a directory of cards and notes to your disk, where you can keep it in git and move it between two servers. And the server is one you run yourself.

**Any agent can read and write it.** `ud` is an ordinary command-line tool with no plugin. Any agent that can run a shell, whether Claude Code, Codex, OpenCode or anything else in a terminal, can use it to read and write your cards. For sessions udctl starts on your machine, the `ud` usage is already in the agent's system prompt.

**And if you ever stop using udctl, everything comes with you.** Tasks, notes, agent definitions and skills are all plain text, and all of it exports. `ud get agents -o apply` and `ud get skills -o apply` write agents and skills out as YAML. `ud pull <path>` brings a folder's cards, notes and attachments to your disk: one .md file per card, named after its title, with notes under `notes/`, in a layout Obsidian opens as is. What lands there are ordinary files, so any other agent can edit them with its usual file tools, and you can move them into whatever software you want to use. Edit locally, and `ud push` sends new, edited, renamed and deleted cards and notes back to the server.

**The plain text that builds up is your data.** Every job an agent does leaves text on a card: why this approach, what it tried, what the tests said. When a debugging routine works, the agent saves it with `ud apply` as a skill that every agent can use from then on. When the division of work is wrong, it edits an agent definition. When an instance setting is getting in someone's way, it changes one key in the YAML that `ud describe systemconfiglist -o apply` exports, then reads it back to check. All of it is text on your own server: you can export it, put it in git, and hand it to a different agent to read, and it comes with you if you change tools.

## Try it

1. Install the udctl desktop app, which registers itself as a daemon. Or run `npm install -g @oatnil/ud`, then `ud login`, then `ud daemon start`.
2. Create an agent and bind it to the Claude Code or Codex you already use.
3. Pick three small jobs you were going to do yourself today, write each as a card, @mention the agent on each one, and go do something else.

Downloads and docs are at [udctl.com](https://udctl.com).
