---
title: "Several agents, one keyboard: what we changed in udctl's Christmas release"
description: "Running several coding agents on one computer gets messy: too many windows, a keyboard that ends up in the wrong place, and no clean way to stop. Four changes in udctl v0.211.0, and what is still rough."
authors: [lintao]
tags: [release, feature]
date: 2026-12-26
image: https://udctl.com/features/blog/several-agents-one-keyboard/00-cover.png
---

If you run more than two coding agents on one computer, the agents are often the tidy part. The screen isn't. Every session wants a window, every window wants your keyboard, and when it's time to restart the machine, you have to work out who is halfway through what.

We build udctl (UnDercontrol), a tool for running agents like this. Version 0.211.0 came out on Christmas Day, and most of it is about that mess. This post covers four changes, why each one matters in a working day, and what is still rough.

<!-- truncate -->

## What udctl is, in one minute

udctl is a workspace for people and AI agents. Work lives on cards, as in any task app. The difference is that you can @mention an agent on a card, and udctl starts it on your own machine: Claude Code, Codex, OpenCode or another agent that runs in a terminal, using the login you already have there. What the agent finds and finishes goes back onto the card.

It's for people who already use a terminal agent and now want to hand out several jobs at once. There is a web app, a desktop app for macOS, Windows and Linux, and a command-line tool called `ud`. It isn't open source, but it's free for personal use, and you can run the server yourself.

Two words you'll need below. A **session** is one agent at work in its terminal. A **machine** is a computer that sessions run on.

## 1. Sessions open as tabs, not windows

*Desktop app only.*

Until now, each session opened in a window of its own. With four jobs running you had four windows on top of your editor, and to find the one that had asked you a question, you went through the pile.

Now sessions open as tabs in the main window.

![Before: three overlapping session windows. Now: one window with four session tabs. The newest tab was opened by an agent, and the person stays on the tab they were reading.](/features/blog/several-agents-one-keyboard/01-sessions-as-tabs.png)

*Illustration with sample content, not a screenshot: the same work as a pile of windows and as tabs.*

The part we cared about most is what happens when an agent opens a session. Say you ask a lead agent to get a release ready, and it hands the tests to a second agent. That new session goes to the end of the tab strip, and you stay on the tab you were reading. You look at it when you want to.

A few details:

- **Second monitor:** "Move to window" gives a session its own window, and "Back to a tab" brings it back. The session keeps running either way.
- **Closing by mistake:** closing a session that is still running now asks first.
- **Finding one:** Ctrl+Q lists tabs and windows together, most recently used first.

If the main window isn't open, a session still gets its own window, as before.

## 2. The keyboard stays with you

*Desktop app only.*

With several terminals open, the easy mistake is typing into the wrong one. You're halfway through an answer to one agent, something else comes to the front, and the rest of your sentence lands in another agent's prompt. Press Enter, and that agent starts acting on half a thought.

So we settled on a rule: **an agent can open a session or point you to one, but that doesn't move your keyboard.** You move it, by going somewhere.

![Three session windows. The one in the middle is lit and shows a line being typed. The two others are dimmed. A keyboard below points to the lit one.](/features/blog/several-agents-one-keyboard/02-keyboard-follows-you.png)

*Illustration: the lit window is the one you are typing in.*

In practice:

- Switch to a session, as a tab or a window, and you can type at once, with no click first.
- Click the sidebar or an input box on the main page, and the keyboard stays there until you go to a session yourself.
- Windows you aren't using are dimmed, so you can see where your typing will go before you type.

If you ask an agent to take you to a page, the main window does come forward and the keyboard goes there. You asked for that one.

It isn't finished. If an agent or the server closes the very session you're typing in, your next keys go to whatever comes up in its place, and Enter may send them. If another program brings udctl to the front, your typing goes to the session it shows. There's also no setting to turn the dimming off, and some small grey or colored text is hard to read in a dimmed window.

If you build tools for agents, this is the idea I'd borrow first. Decide who is allowed to move the keyboard, and make the answer "the person".

## 3. Drain a machine before you restart it

*Web and desktop app.*

Your laptop wants to install an update, and four agents are working on it. You could wait for all of them, or restart and lose whatever they hadn't written down.

Kubernetes has had an answer for servers for years: stop sending new work to the machine, let the running work wind down, then do your maintenance. We borrowed it, names included. The `ud` commands have been there since v0.201.0. What's new is that you can now do it with two buttons, on the Agents page under Machines:

- **Stop new sessions:** nothing new starts on this machine. What's running carries on.
- **Drain:** the same, and the running sessions are wound down too.

![A timeline of a drain. Agent sessions are told to save their work. One saves and ends by itself, one is still busy and is ended at 10 minutes, one that had not started is ended at once. No new session starts on the machine until you press Resume.](/features/blog/several-agents-one-keyboard/03-drain-a-machine.png)

*Illustration: what happens to each kind of session when you press Drain.*

Drain first shows how many of your sessions it will end, and asks. Then agent sessions are told to save their work, sessions still running after 10 minutes are ended, and sessions that hadn't started are ended at once. The machine takes nothing new until you press **Resume**.

Resume doesn't bring the ended sessions back. An agent that saved in time left a note on its card, so you @mention an agent on that card again, and it reads the note and picks up from there.

The buttons are for the machine's owner, and they're greyed out while the machine is offline. If you'd rather type it, or want to give it a different deadline:

```bash
ud get daemons                              # find the machine's id
ud cordon daemon <id>                       # stop new sessions
ud drain daemon <id> --grace-period 5m      # wind down within 5 minutes
ud uncordon daemon <id>                     # take new sessions again
```

## 4. Colors you can live with all day

*Web and desktop app. Not in the phone app yet.*

This is the small one, and the one you'll notice first. In Settings, under Appearance, you can now pick from five themes: Default, Paper, Sea, Pine and, because of the date, Merry Christmas. You choose one for light mode and one for dark mode.

![The five built-in themes, each in light and dark: Default, Paper, Sea, Pine and Merry Christmas.](/features/blog/several-agents-one-keyboard/04-color-themes.png)

*Illustration, drawn with the themes' own colors.*

You can also make your own. Start from any theme and change only the colors you care about. The rest follow, and text that would be hard to read is adjusted. Your themes are saved to your account, so they're there on your other computers too. The server has to be on v0.211.0 for this section to appear.

## Fixes worth updating for

- **Notes:** a note could fail to save because a different card had been changed by another device or an agent in the meantime. That's easy to run into when agents work next to you. It's fixed.
- **Scheduled jobs:** editing a job in the app, even just its name, could drop settings that the form doesn't show, such as its folder or assignee. They're now kept. Settings a job has already lost don't come back, so check your jobs once.
- **Security:** this version contains security fixes. Please upgrade soon, above all if more than one person uses your server.

One change can break scripts. Creating an API key, setting your password and changing your AI providers now need your own login, and so do admin changes to users and roles. With an API key, or from inside an agent session, those calls answer `403 AUTH_HUMAN_LOGIN_REQUIRED`.

## Try it, or update

**New to udctl:**

1. Install the [desktop app](https://udctl.com/download). It registers your computer as a machine by itself.
2. Create an agent and connect it to the Claude Code or Codex you already use.
3. Write two or three small jobs as cards, @mention the agent on each, and watch the tabs fill up.

**Already using it:** update the server first, then the desktop app and the CLI (`npm i -g @oatnil/ud`, or `brew update && brew upgrade ud`). If you got the CLI from the desktop app, updating the desktop app is enough. Coming from v0.210, there's no database migration. Coming from v0.209 or earlier, back up your database first and read the v0.210.0 notes. The full list is in the [release notes](https://udctl.com/docs/release-notes).

There's also a [49-second video](https://youtube.com/shorts/Wkrh4U5Yj4Y) of the same release, with Santa in it.

If you run several agents side by side, I'd like to know what goes wrong first at your desk: the windows, the keyboard, or knowing who is doing what?
