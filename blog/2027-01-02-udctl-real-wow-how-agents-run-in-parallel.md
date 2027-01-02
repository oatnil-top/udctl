---
title: "udctl real WoW: how agents run in parallel"
description: "A dozen agents write code in the same repository at once. One card, one worktree, one branch, and whoever wrote the code does not accept it. These are the rules we work by."
authors: [lintao]
tags: [story, feature]
date: 2027-01-02
image: https://udctl.com/features/blog/udctl-real-wow-how-agents-run-in-parallel/00-cover-en.png
---

What happens when a dozen agents write code in the same folder?

Agent A has just switched to its own branch. Then agent B switches it away. A doesn't know, commits as usual, and its code lands on B's branch. And when two of them change the same line, the merge ends in a conflict.

I deal with this every day. Right now I have 11 sessions open. At the peak there are 15 or 16 writing code at once, all starting from the same directory.

My answer is a set of written rules. We call it our WoW, our way of working. I'm not the one who follows it, either. The agents create the worktrees, write the code, test it, open the pull requests and merge them. What I do is pick options that Alfred puts in front of me. Alfred is an agent too, the one that talks to me.

On a busy day, we merge into main 24 times. Every one of those merges has a permit first: either I said yes on the spot, or it was something I had already decided.

<!-- truncate -->

Here is where the rules draw the boundaries, and what keeps them in place.

## Why they get in each other's way

A repository directory can only be on one branch at a time.

With a dozen sessions working in it, that becomes a problem. Whatever branch the directory is on, the next commit lands there, no matter who makes it. That's how A and B ran into each other.

![A and B each switch branches in the same directory, and A's commit lands on B's branch](/features/blog/udctl-real-wow-how-agents-run-in-parallel/01-wrong-branch-en.png)

*By the time A commits, the directory is on B's branch. Sample content.*

Two agents changing the same line is a different kind of collision. Separate directories don't make it go away. But both changes stay complete on their own branches, so when you merge, you can see exactly where they differ.

So the first rule is: **the shared directory is read-only, and it always stays on main.** Nobody changes code in it.

To write code, an agent opens a working directory of its own next to it, a git worktree. It types these two lines itself. I don't have to:

```bash
git fetch origin
git worktree add ../wt-<card> -b <card-branch> origin/<feature-branch>
```

One card, one worktree, one branch. Once the work is merged, an agent removes the worktree, too.

## How a card gets to main

![From my one sentence, to Alfred's card, the PM's assignment, Dev and Tester in parallel, one pull request, the review, my "merge", and main](/features/blog/udctl-real-wow-how-agents-run-in-parallel/02-one-card-to-main-en.png)

*I show up twice: one sentence at the start, one tap at the end.*

1. **I say one sentence.** Alfred turns it into a card. Anything big goes to a design agent, which splits it into smaller cards. Each one says what "done" means.
2. **The PM assigns the work.** The PM is an agent as well. Every assignment fixes three things: the card number, the feature branch and the card branch. The agents that write code don't make up names.
3. **Dev does the work.** It creates its own worktree, writes the code, runs the tests locally and pushes its card branch. Then it writes a delivery note on the card: how each requirement was met, which commit it is, which tests ran, and what it couldn't verify.
4. **Tester accepts it, or doesn't.** It doesn't look at the code. It tests from the outside, against the card, at one exact commit. One more commit, and that acceptance no longer counts.
5. **The PM collects the cards.** Each accepted card is squashed into one commit on the feature branch. When all the cards are in, the PM opens one pull request to main.
6. **A reviewer reviews it.** That's yet another agent. It only reads, and never changes code. Its "must fix" list has to be empty and every cloud check has to be green before anything moves on.
7. **Alfred lays out the options.** Merge, or not yet. Next to them are the PR link, a screenshot, one plain sentence about what I'll see change, and what hasn't been verified. If it's a fix I've already decided on, Alfred doesn't ask again and goes straight to the next step.
8. **I tap one.** Alfred records my choice as a permit. The deploy agent takes it, runs the merge script, and pushes to main.

I show up twice in those eight steps: once to say what I want, and once to pick an option. If something needs a decision along the way, Alfred lays out the options for that as well, and I pick. Agents do everything else.

## How the branches run

Here is the same thing, seen from git:

![A feature branches off main, two cards branch off the feature, each comes back as one commit after acceptance, and the feature merges into main](/features/blog/udctl-real-wow-how-agents-run-in-parallel/03-branches-en.png)

*Cards go into the feature, the feature goes into main. Each step shows who does it.*

When a card goes into the feature, the whole card becomes one commit, so half-finished changes don't come along. When the feature goes into main, it's a real merge, so every card can still be found in the history.

Urgent fixes are the exception. They branch straight off main, but they still need a pull request, a review and a permit.

## The five rules that matter most

- **Whoever wrote it does not accept it.** Writing, accepting, reviewing and merging are four different roles. Nobody gets to declare their own work done.
- **One feature, one pull request.** Cards can go into the feature branch without asking me, as long as they've been accepted. I only look at the step from feature to main. Otherwise, a dozen agents could line up a dozen pull requests for me in one night.
- **What I've decided, they don't ask twice.** On December 19, I told Alfred: "For things like this, I've already made the decision. Just merge it, don't stop here and wait for me." Later I added one more: if they find a bug themselves, fix it and test it, they can merge that, too. New features, changes I haven't decided on, security, and anything that deletes data still come to me first.
- **A permit covers one commit.** I said yes to the version I saw. If the code changes after that, the permit is void and they have to ask again. If it's only new commits from main being synced in, they don't.
- **What wasn't verified gets written down.** Every delivery note and pull request has a section for it. It's far more useful than "all tests passed", because it tells me where to worry.

I added the screenshot later. For a while, all I got was commit hashes and jargon, so I wrote back: "Send me a screenshot or something. Not this dry text, and please talk like a human."

## Writing it down isn't enough

Agents forget, and agents slip. So the same rules live in five places:

- **One card:** the only master copy of the whole process. Every change adds a line: what changed, and whose words it came from.
- **The agents' prompts and skills:** each role reads only its own part, with the commands to start with and what to write at the end.
- **CLAUDE.md in the repository:** whichever agent comes in, the first thing it reads is "one card, one worktree, never push main".
- **A pre-push git hook:** it refuses direct pushes to main, and pushes that carry another card's commits.
- **The merge script:** the only way into main. If the permit, the commit, the test record or the review doesn't match, it doesn't merge.

The first three rely on the agents to behave. The last two don't.

## A real example

Chat, new in v0.215.0, was built this way.

It was split into 8 cards: three for the backend, two for the web, one to finish up, one for the privacy page, and one that only turned up during acceptance. The first card went into the feature branch at 10:53 PM on December 31. At 12:06 PM the next day, all 8 went into main as one pull request, and it shipped that day.

The card that turned up is the interesting one. Chat should only answer its owner. During acceptance, it turned out that it would also answer messages from other sources. So a card was opened on the spot. First came a test that catches the problem, then the fix, and it was closed before anything was merged.

I didn't have to do any of that. What reached me was still one pull request and one permit.

## What it costs

- **udctl doesn't create the worktrees.** udctl shows me which machine, repository and branch each session is on, and it handles assignments and messages. Keeping them apart depends on agents following the rules.
- **Cloud checks only run before a merge.** They don't run on every push. Agents test locally, and when it's time to merge, the cloud checks are started by hand and have to be green. There's another round at release. It's faster, but some problems show up later than they could.
- **The hook stops slips.** It's installed on the local machine, so anyone who really wants to get around it can.

## Want to try it? Install the skill

These rules are now a skill called way-of-working. It's the general version, without our card numbers or agent names, and it works with one agent or a dozen.

Without UD (UnDercontrol), run this inside your repository. It works for Claude Code, Codex and Cursor, and you need Node.js:

```bash
npx skills add oatnil-top/ud-schemas --skill way-of-working
```

With UD, run this one. It installs the skill into your UD, not into the local repository. Then add way-of-working to the skills of the agents that write code:

```bash
ud market install skill way-of-working
```

After that, just tell your agent what you want:

> Use way-of-working. Three things: add a count command, make search ignore case, export as JSON.

Swap in three things of your own, ideally unrelated. Then wait for the options to show up in front of you.
