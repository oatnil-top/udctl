---
title: "Another level of abstraction, same level of transparency"
description: "Hand the work over without closing your eyes. udctl remembers what you keep repeating to your coding agents, and the terminal you know is always one look below."
authors: [lintao]
tags: [story, feature]
date: 2026-12-28
image: https://udctl.com/features/blog/another-level-of-abstraction/00-cover-en.png
---

Picture an ordinary evening.

It's nine o'clock, and you have two terminals open. One agent is changing the orders API, the other is filling in tests. You start a third and begin to type: "You're the backend engineer. Always run the tests..." Halfway through, your hands stop. You've already said this twice today.

You'd love to hand this part over, and you're a little afraid to. Give it to a tool, and what you often get back is a spinner and, at the end, a beautifully written summary. Your way is tedious, but at least every step happens in front of you, and one sentence is enough to stop a wrong turn.

So you sigh, and paste the briefing again.

Either you hand it over and close your eyes, or you keep watching and do all the repeating yourself. Are those really the only two choices?

<!-- truncate -->

## Think of the colleague you trust most

With some colleagues, you hand over the work and your shoulders drop.

You explained the project to them once, and that was enough. And their door is always open. You walk past, look in, and see what's on the screen. Something looks off, you say a word, and they change course.

You can let go precisely because you can always look.

That's the feeling we're after with udctl (UnDercontrol). It builds one more floor on top of agents like Claude Code and Codex, and that floor remembers everything you'd otherwise repeat. But it's made of glass. Look down, and you can see exactly what's going on below.

Another level of abstraction. Same level of transparency.

## Say it once

With that floor in place, the evening goes differently.

Who "Backend" is, and how it should work, you wrote down long ago, once. Tonight you only open a card: "Move the orders API to v2. Customers must not notice." Then you call its name: @Backend, go ahead.

It knows who it is, and it can read what this is about. No introductions. You're already on to the next thing. And the tests that have to run every night? Give them a time, and they start by themselves.

![Left: the same briefing typed into three terminals. Right: a role, a background and a schedule, each written once.](/features/blog/another-level-of-abstraction/01-written-once-en.png)

*Before, the same words three times. Now, each thing once. Illustration with sample content.*

## Look down, and it's the terminal you know

Halfway through, you wonder how it's going.

You open the session, and there it is: the running Claude Code, just as if you'd started it yourself. Scroll up, and you see which files it read, which lines it changed, which test failed and how it fixed it. Even the briefing udctl gave on your behalf is there to read.

Then something occurs to you, so you type it: "Open v2 to our own accounts first." It says OK and carries on.

Nobody has tidied it up before showing it to you, and nobody stands between the two of you. Whatever made you love the command line is still right there.

![Left: a conversation where someone writes "@Backend go ahead". Right: the terminal underneath, where the line "Open v2 to our own accounts first" has just been typed and the agent is already working on it.](/features/blog/another-level-of-abstraction/02-step-in-en.png)

*Call its name on the left, step in on the right. Redrawn interface with sample content.*

## What it remembers, you can read

The things this floor remembers for you aren't locked in a black box, either. "Backend", laid out flat, is a few lines of text (shortened here):

```yaml
kind: Agent
spec:
  name: backend
  prompt: You are the backend engineer. Always run the tests.
```

If a sentence isn't working, change that sentence, and the next job follows the new one. Keep it next to your code, where everyone can see who changed what, and improve it together. What you learn about working with agents adds up, line by line, instead of disappearing into old chats.

And if one day you don't want UnDercontrol any more, that's fine too. Take your cards and notes with you, and they're Markdown files. Roles and schedules are a few lines of text, conversations can be saved as text as well, and the files you uploaded are still the same files. They're your own documents, in your own folder. Open them in Obsidian, or hand them to a different agent to read.

You can change tools. What you've built up stays yours.

## Back to that evening

It's half past nine, and the third job is out of your hands. This time you didn't introduce anyone to anyone.

You get a glass of water, come back, open the first session, scroll up a little, add one sentence, and close it again. You feel calm, because you know what it's doing, and you know you can walk in whenever you like.

The repeating is gone. The view is all still there.

You could try it tonight. Install the [desktop app](https://udctl.com/download), and let the [getting started guide](https://udctl.com/docs/getting-started) take you to your first handed-over job. It's free for one person and for teams of up to three. If you'd rather see it first, there's a [47-second film](https://www.youtube.com/shorts/eGGte42Q0yI).

What's the sentence you type most often at the start of a session? Start with that one.
