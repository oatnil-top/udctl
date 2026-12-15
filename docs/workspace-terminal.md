---
title: Workspace Terminal
description: Start a workspace session from a task; a desktop daemon launches an agent to implement it
sidebar_position: 6
---

# Workspace Terminal

The Workspace Terminal is a desktop feature that opens a dedicated window for implementing tasks with a terminal-based agent (Claude Code, Codex, OpenCode, …). It provides a side-by-side view of task details and an embedded terminal, connected to a real PTY process.

## Overview

You start a **workspace session** from a task. The session runs on a **daemon** — your desktop app (Electron) registered as a daemon — which opens a new workspace window:

- **Left panel**: Task details with auto-refresh (detects note updates from the ud CLI)
- **Right panel**: xterm.js terminal running the agent with ud CLI skill context

The agent's launch command carries only one fixed short sentence: run `ud send-input session <session-id> --briefing`, then stop. That command asks for the session's full briefing (the task context, starting with an instruction to load the `ud-cli` skill), and the daemon types it into the terminal as the agent's next user message. Nothing is added to the agent's system prompt. Users don't need the `/init-task` skill file installed — it works out of the box. Details: [Command Execution](#command-execution).

> This feature relies on the desktop app (Electron) running as a daemon; the web app itself does not provide a local terminal.

## Quick Start

1. On the **Workspaces** page, register this device as a daemon (the app detects your machine name and platform and connects to the backend over SSE)
2. Link the task, or its board, to a **Project** whose directory points at your code — optional but recommended
3. Open any task, pick an online daemon in the workspace session area, and **start a session**
4. The desktop app on that daemon opens a workspace window with the agent ready to implement the task

## How a session is launched

A workspace session is **not** a local "click a terminal icon and a window opens" action — it goes through a daemon pipeline, even when the target daemon is this same machine:

```
start a session from a task
  → backend POST /workspace/init   (the backend resolves cwd/tmux — it is the single
                                     source of truth, SST)
  → an SSE workspace_init event is pushed to the target daemon
  → the daemon (desktop app main process) calls createWorkspaceWindow + spawns the PTY
```

- **Register the device as a daemon**: after registering on the Workspaces page, the desktop app connects to the backend over SSE and waits for instructions.
- **Backend resolves cwd / tmux (SST)**: cwd, tmux session name, and the launch command are resolved by the backend and delivered with the `workspace_init` event — the daemon does **not** read board metadata locally.

### Which machine a session lands on

When you pick a daemon yourself, that is the one. When an agent starts a session for you —
an `@alfred` mention, a message from Telegram, a scheduled wake — the backend chooses, and it
chooses **your own machines first**: a machine shared with you is used only when none of yours
is online. Your agent runs against your files, on hardware you control, whenever that is
possible at all.

The order after that is: a daemon the agent is pinned to, then the one you last ran a session
on, then whatever is online. Pinning an agent to a specific daemon in the agent settings
overrides the preference — on a multi-user instance that pin applies to everyone, which the
setting says next to the field.

If none of your machines is online, nothing is lost. The message stays in its thread, and the
bot replies with how to bring one back — open the desktop app, which connects on launch, or run
`ud daemon start` on any machine you use. Your next message after that starts the session, and
it reads the thread it is bound to, so it sees everything said while nobody was listening.
There is no queue to drain and nothing replays.

## Default agent CLIs

Every account gets its own copy of these agent CLIs, which you can edit, rename or delete under Profile → Agents:

| Name | CLI | Default command |
|---|---|---|
| `claude` | Claude Code | `claude --dangerously-skip-permissions` |
| `codex` | Codex | `codex --yolo` |
| `opencode` | OpenCode | `opencode --auto --prompt {{prompt}}` |
| `gemini` | Gemini CLI | `gemini --yolo` |
| `copilot` | GitHub Copilot | `copilot --yolo -i {{prompt}}` |
| `qwen` | Qwen Code | `qwen --yolo` |
| `pi` | Pi | `pi` |
| `agy` | Antigravity CLI | `agy -i` |

When an agent has no CLI of its own, the session runs the first of these that a daemon reports installed, in the order claude, codex, gemini, opencode, copilot, qwen, pi, agy. Any other terminal agent can be registered as a custom CLI.

`agy` takes no permission flag: it follows the permission mode in its own settings file, `~/.gemini/antigravity-cli/settings.json`.

## Session Configuration

Where a session runs and how it is wrapped is configured on the **task** and its **Project**, not on the board. The backend reads these when resolving session parameters.

### Working Directory

Sessions start in the directory of a linked **Project**: the task's own project first, then the board's project. A task can also carry its own `metadata.cwd`, which beats any project.

**Example**: Link the board to a Project whose directory is `/Users/me/projects/my-app` and every session for its tasks runs there, giving the agent access to your project files.

If nothing resolves, the session falls back to `~/.undercontrol/workspace` (a dedicated sandbox).

### Tmux Session

Optional, per task. Set the task's `metadata.tmuxSession`:

```bash
ud patch task <task-id> --set tmuxSession=<name>
```

When set, the launch command is wrapped in a named tmux session. The actual session name is `<name>-<task-slug>` (a task slug is appended so different tasks don't share a session):

```bash
tmux new-session -As <name>-<task-slug> '<agent launch command>'
```

**Behavior**:
- If the session already exists: attaches to it
- If the session doesn't exist: creates it and runs the agent
- Closing the workspace window does NOT kill the tmux session — it continues in the background
- Reopening the workspace reattaches to the running session

This is useful for long-running implementations where you want the agent session to persist even if you close the window.

## CWD Resolution

The cwd is resolved by the **backend** (single source of truth) and delivered with the `workspace_init` event. The daemon only expands `~` and applies the fallback when it's empty:

```
explicit cwd → task metadata.cwd → task's project → agent's (or request's) project
  → board's project → your Default project
fallback: ~/.undercontrol/workspace   (a dedicated sandbox that limits the agent's access scope)
```

## Architecture

### Components

| Component | Location | Role |
|-----------|----------|------|
| Workspaces page / session controls | Vite app | Register daemons; start a session on a task (`POST /workspace/init`) |
| Backend workspace handler | Go backend | Resolves cwd/tmux/command (SST); pushes `workspace_init` over SSE |
| `daemon-connector.js` | Electron main | Receives `workspace_init` over SSE; calls `createWorkspaceWindow` |
| `workspace-manager.js` | Electron main | Spawns the BrowserWindow + PTY per session |
| `preload/index.js` | Electron preload | Exposes `workspaceApi` (PTY I/O, window control) via contextBridge |
| Workspace page | Vite app | Split layout with xterm.js terminal |

### Data Flow

```
Start session (Vite app)
  → POST /workspace/init { task_id, daemon_id }
  → backend resolves cwd / tmux / launch command (SST)
  → SSE 'workspace_init' → target daemon (Electron main)
  → daemon-connector → workspace-manager.createWorkspaceWindow
  → BrowserWindow + PTY spawned; agent launched with the delivered command
  → PTY output → IPC → xterm.js renderer
  → User keyboard input → IPC → PTY stdin
```

### IPC Channels

| Channel | Direction | Purpose |
|---------|-----------|---------|
| `workspace:pty-data` | main → renderer | PTY stdout data |
| `workspace:pty-input` | renderer → main | User keyboard input |
| `workspace:pty-resize` | renderer → main | Terminal resize events |
| `workspace:pty-exit` | main → renderer | PTY process exited |
| `workspace:closed` | main → renderer | Window was closed |

### Window Management

- **One window per task** (manual sessions): starting the same task again focuses the existing window; agent-spawned sessions each get their own window
- **Position persistence**: Window bounds saved to `~/.undercontrol/workspace-positions.json`
- **Cascade positioning**: New windows are offset by 30px from the last one
- **Cleanup on close**: PTY process is killed when the window closes

## Terminal Details

### Shell Startup

The workspace spawns a login+interactive shell with an augmented environment:

- `TERM=xterm-256color` for full color support
- `COLORTERM=truecolor` for 24-bit color
- PATH extended with common tool locations (`/usr/local/bin`, `/opt/homebrew/bin`, `~/.local/bin`, etc.)

### Command Execution

The launch command is resolved by the backend (the old main-process `buildAgentCommand` was removed) and delivered to the daemon with the `workspace_init` event, together with the session's full briefing. An agent session gets its instructions in three steps:

1. **A short launch line.** The backend adds one fixed sentence to the agent CLI's command: substituted for `{{prompt}}` when the command has that placeholder, otherwise appended as the last argument. The sentence only tells the agent to run `ud send-input session <session-id> --briefing` and then stop. None of the briefing's content goes on the command line.
2. **The briefing is kept on disk.** Before starting the CLI, the daemon writes the briefing to `~/.undercontrol/prompts/<session-id>.md`.
3. **Typed in, read back, then Enter.** When the agent runs the command, the daemon enters the briefing into the agent's input box as the user's own keystrokes, so it arrives as a plain user message. Line breaks are typed as `␤` so that none of them submits the message early, and the text goes in 512-byte chunks, each one sent after the terminal has drawn the previous one. The daemon then reads the terminal back and presses Enter only when both the beginning and the end of the briefing are in the input box; if it cannot confirm that, it clears the box and tries again instead of submitting. OpenCode and Antigravity (`agy`) receive the briefing as one paste instead of keystrokes, because those two CLIs take a paste more reliably.

The briefing begins with an instruction to run `ud describe skill ud-cli`, which is how the agent loads the ud CLI instructions, so users don't need the `/init-task` skill file installed. If the agent has not asked for its briefing 60 seconds after the session started, the short line is sent once more; if there is still nothing at 120 seconds, the backend replies in the thread that started the session.

After the agent exits, the shell remains alive so you can run additional commands.

## Troubleshooting

### Terminal shows wrong directory

**Problem**: The session starts in the sandbox (`~/.undercontrol/workspace`) instead of the project directory.

**Solution**: Check that the task, or the board it is on, is linked to a Project with a directory, or that the task has `metadata.cwd`. The backend resolves the cwd when the session starts, so the link must be saved before you start it.

### node-pty errors on startup

**Problem**: Error like "NODE_MODULE_VERSION mismatch" in the console.

**Solution**: Run `npx electron-rebuild` in the `ud-electron-vite` directory to rebuild native modules for the current Electron version. This is needed after Electron or Node.js version changes.

### Tmux session not persisting

**Problem**: Closing the workspace window kills the agent session.

**Solution**: Set the task's `metadata.tmuxSession` (`ud patch task <task-id> --set tmuxSession=<name>`) before starting the session. Without it, closing the window kills the PTY's whole process group, agent included. With tmux, only the tmux client goes away — the tmux session continues in the background.

### Window opens but terminal is blank

**Problem**: The workspace window opens but the terminal panel shows nothing.

**Solution**: This can happen if node-pty failed to load. Check the Electron main process console for `[WorkspaceManager] Failed to load node-pty` errors. Run `npx electron-rebuild` to fix native module issues.
