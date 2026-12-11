---
title: "Programmers are not writing code, they are solidifying knowledge"
description: "What a programmer is really doing is gathering the knowledge scattered across people's heads, chat logs and meetings, and turning it into a form that is stable, doesn't forget, and can run on its own."
authors: [lintao]
tags: [essay]
date: 2026-12-11
---

Ask a programmer what they do all day and the most common answer is "write code." That answer isn't wrong, but it only describes what their hands are doing.

More and more, I think writing code is only the surface. What a programmer is really doing is gathering the knowledge scattered across people's heads, chat logs and meetings, and turning it into a form that is stable, doesn't forget, and can run on its own. Code is just the hardest of those forms.

Put another way: programmers are not writing code, they are solidifying knowledge.

This is an idea I've held for a long time. In this post I want to spell it out, and say how it has changed the way I look at my own work.

<!-- truncate -->

## 1. What two lines of code hold

Say you've taken over a project, and in the settlement module you find this:

```go
// Settlement days are cut on Singapore time, not server time (UTC).
// Finance reconciles by local date; cutting on UTC would book orders placed before 8 a.m. to the previous day.
y, m, d := order.PaidAt.In(sgt).Date()
settleDate := time.Date(y, m, d, 0, 0, 0, 0, sgt)
```

Just two lines. But what they hold is far more than two lines:

- Finance reconciles by local date: a business rule.
- The servers run on UTC: a technical fact.
- When the two don't line up, days get miscounted: a problem someone once found.
- "Which side should we count by?": a decision made in some discussion.

Whoever wrote these two lines may have spent a minute typing them. But before typing, they may have spent half a day: confirming the rule with finance, going through the ledgers that didn't match, and going back and forth in the group chat for several rounds. That half day was the real work. The code is just what the result of that work looks like once it's been fixed in place.

Without these two lines, where would that knowledge go? Most likely it would stay in a few people's heads, and in a stretch of chat history that soon gets buried. Once they leave, or even just after six months, the knowledge is gone, and the next person steps in the same hole again.

With these two lines, the knowledge is solidified. It no longer depends on anyone remembering it. Every order that comes in, it runs once more on its own.

## 2. What "solidifying" means

Knowledge starts out liquid: scattered across people's heads, shifting as it's talked about, and liable to flow away at any time.

If I had to give "solidifying" a fuller definition, I'd put it this way:

> Gather the knowledge spread across individuals, make it consistent and self-improving, and make it able to run.

There are four things in that sentence.

**Gather.** The knowledge a system needs never lives in one person. Finance understands reconciliation, support knows where users get stuck, ops knows which machine tends to have trouble in the middle of the night, and a veteran colleague remembers why it was designed this way in the first place. A codebase is one of the few carriers that can put all of this in one place.

**Consistent.** Gathering it isn't enough; different people's knowledge often contradicts itself. Product says this one can be refunded; finance says this one has already been settled. When you write it as code, these contradictions have nowhere to hide: the compiler, types and tests force them to agree. Whatever doesn't add up is either found while the code is being written or turns into a bug in production.

**Self-improving.** Solidified knowledge isn't finished once it's written. Every bug fixed, every test added, every refactor that makes a concept clearer makes that knowledge more accurate. This process doesn't depend on the original author still being around either; whoever comes later can keep improving it.

**Able to run.** This is the biggest difference between code and documentation. Knowledge in a document has to be read, understood and then followed by a person; knowledge in code runs by itself, executing once more with every order and every request.

"Able to run" also comes in degrees. From soft to hard, knowledge sits roughly along a line like this:

1. **In someone's head**: the most flexible, and the easiest to lose.
2. **Chats and meetings**: said out loud, but scattered along a timeline and hard to find again afterwards.
3. **Notes and documents**: written down, searchable and shareable, but they depend on someone reading them and following them.
4. **Checklists, scripts and config**: they start to be executable, but often still need someone to remember to run them.
5. **Code, types and tests**: the knowledge runs and checks itself, and a violation is an immediate error.
6. **Automated processes**: CI, scheduled jobs, agents. Not even "when should this run" needs anyone to remember it.

The further down, the more reliable, because it depends less on people's memory and discipline; the further down, the more rigid, too, and the more it costs to change.

A large part of a programmer's job is pushing knowledge down this line. Code is special because it sits at the hardest end of it: documentation can be ignored, conventions can be broken, but code gets executed. A computer doesn't accept "roughly," "generally speaking" or "it depends." It forces you to state the knowledge until there is no ambiguity left at all.

This also explains why writing code is so tiring. Most of the time isn't spent typing; it's spent turning vague knowledge into precise knowledge.

## 3. Everything as Code: even the environment gets solidified

In my full-stack and DevOps work, the place I feel this most is actually infrastructure.

It used to be that how an environment was set up lived in an ops colleague's head, in a wiki page nobody was sure was still accurate, and in a sequence of buttons clicked in a console. A line of config changed by hand on a server, and once someone else took over, nobody knew about it.

What tools like Terraform and Kubernetes do is solidify this knowledge too, and in a declarative style. Take this piece of Kubernetes configuration:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
spec:
  # At least 3 replicas: when one node is under maintenance, the service stays up
  replicas: 3
  selector:
    matchLabels:
      app: api
  template:
    metadata:
      labels:
        app: api
    spec:
      containers:
        - name: api
          image: registry.example.com/api:1.4.2
          resources:
            limits:
              memory: 512Mi
```

There isn't a single "how" in this config: no logging into some machine first, no starting some process first. It only states "what it should be": three replicas, this version, this much memory. An imperative script solidifies steps; a declarative config solidifies the result. Steps change with the environment; the result is closer to the knowledge itself.

Held against the four things from the previous section, declarative infrastructure does every one of them:

- **Gather:** the whole environment is written in one Git repository, no longer scattered across a few people's memories and a few machines.
- **Consistent:** `terraform plan`, schema validation and policy checks find conflicts before a change actually takes effect.
- **Self-improving:** every change goes through a PR and review, and after an incident postmortem, the lesson can go straight into a line of config.
- **Able to run:** and not just once. Kubernetes controllers keep comparing "the declared state" with "the actual state," and pull it back on their own as soon as they drift. The knowledge isn't executed once and done; it keeps watch over the system.

That's what Everything as Code means: infrastructure, configuration, permission policies, documentation, more and more of what used to rely on people remembering it, written as text that can be versioned, reviewed and executed. People who write business code and people who manage infrastructure are really doing the same thing.

## 4. Requirements are only clues; knowledge has to be dug out

The product manager says: "Users can request a refund." One sentence.

To write it as code, you have to answer a whole string of questions: within how long after ordering can they get a refund? Can they refund only part of it? How do you handle an order that used a coupon? What about one that has already shipped? Where does the money go back to? What happens if the refund fails?

Some of the answers are in the product manager's head, some in support's experience, some in the payment provider's documentation, and some nobody has thought about at all. The programmer has to find them one by one, get them clarified, fill in the parts nobody thought about, and finally write them as a set of rules a computer can execute.

That's why the programmer is often the first person on the team to notice that "this requirement hasn't actually been thought through." Not because we're picky, but because solidifying doesn't allow vagueness.

Seen this way, writing code is really a kind of knowledge work: collecting, clarifying, organizing, verifying, fixing in place. Typing is only the last step.

## 5. Change the perspective and a lot of things make sense

Once you see code as solidified knowledge, many questions people usually argue about get much clearer answers.

**Lines of code are not output.** Deleting a thousand lines of code may be distilling the knowledge into something purer; copy-pasting ten thousand lines may solidify no new knowledge at all.

**Naming is the skeleton of knowledge.** A good name pins a concept down. `settleDate` solidifies one more concept than `d2`. Call it in the code what the business calls it, and the knowledge lines up.

**Tests solidify "what counts as correct."** Code solidifies the method; tests solidify the expectation. Code without tests only says how to do it, not what doing it right looks like.

**"Why" is the easiest thing to lose.** Code is naturally good at solidifying "what" and "how," but not "why." Why this approach was chosen, why it can't be changed to that one, has to be filled in by comments, commit messages, PR descriptions and design records. A comment that only explains what the code is doing isn't much use; a comment that says why is filling in the part of the knowledge the code can't hold.

**Don't be quick to tear down and rewrite old code.** Old code is often ugly, but it has a lot of invisible knowledge solidified in it: a strange `if` may have been paid for by some production incident. When you rewrite, the new code can be written quickly, but that knowledge quietly gets lost, until the same incident happens again. There's a saying called "Chesterton's fence": before you tear down a fence, first find out why it was put there.

**Solidifying too early is over-engineering.** Not all knowledge should become code right away. Things that are still changing or not yet thought through, forced into abstractions and frameworks, will be painful to change later. When to solidify, and to which layer, is itself a matter of experience.

## 6. Looking back, I've been doing the same thing all along

I trained as an architect and later switched careers to become a programmer. With no computer science degree, I had to work through every topic on my own, and in those years I picked up a habit: holes I'd stepped in, concepts I'd figured out, configs I'd gotten working, I wrote them all down. At the time it was just fear: if I didn't write it down today, I'd have to spend the time all over again tomorrow.

Back then I'd never thought of the word "solidify." Looking back now, that was solidifying knowledge, only it stopped at the notes layer: written down, but I still had to go look it up and follow it myself.

The longer I've written code, the more I feel it's the same thing, only it can be pushed down a few more layers. A hole you've stepped in can first be a note, then become a script, and finally become a default in the project or a test. Every layer you push it down, there's a little less that people need to remember.

There's a trace of this idea in UnDercontrol, the product I'm building. For example, I've always felt that a task shouldn't just become worthless once it's done: why it was designed this way and which holes were stepped in are worth keeping as documentation; and the tasks themselves are written as Markdown that can go into Git. I won't go into it here. I only want to say that this idea wasn't thought up sitting at a desk; it grew slowly out of years of taking notes, writing code and building things.

So for me, from taking notes to writing code to building my own product, it's always been the same thing: turning what I figured out today into a form I won't have to figure out again tomorrow.

## 7. In the AI era, this perspective matters more

AI is writing code faster and faster. Tools like Claude Code and Codex can write in a few minutes code that used to take an afternoon. If a programmer's value is "writing code," that value is getting cheap fast.

But if a programmer's value is "solidifying knowledge," things look different. AI is very good at generating code, but it doesn't know your company reconciles on Singapore time, doesn't know how the last incident happened, and doesn't know the few unspoken rules in this requirement. That knowledge exists only with you and your team.

AI makes the last stretch of solidifying, translating what has been thought through into code, very cheap. So the stretches before it become worth more: digging the knowledge out, making it clear, judging what's right, and deciding which layer to solidify it to.

And we've started solidifying knowledge specifically for AI: the CLAUDE.md in a project, the skills written for agents, documentation written for machines, the tests used for acceptance. These files are in essence the same kind of thing as code. They all turn what the team knows into a form that doesn't depend on people's memory; only the reader has changed from a compiler to a model.

We used to solidify knowledge for computers to execute; now we also solidify it for AI to understand. People who can do this won't lose their value just because AI can write code.

## 8. A few small habits you can start right away

1. **Before you start, ask: what knowledge am I solidifying this time?** If you can't say, don't rush to write it.
2. **Comments say why, not what.** The code says what by itself.
3. **After fixing a bug, solidify one more layer while you're at it.** Add a test, a lint rule, a comment, or write the reason clearly in the commit message. Step in the same hole only once.
4. **When you do the same thing for the third time, push it down a layer.** From remembering it to a checklist, from a checklist to a script.
5. **Leave a copy for AI too.** Write the project's "everyone knows it but nobody wrote it down" conventions into the project's instructions file. When AI keeps making the same mistake, it usually means a piece of knowledge hasn't been solidified yet.

## Closing

Back to those two lines of code at the start. The person who wrote them may have left long ago, but the thing they spent half a day figuring out is still reconciling the company's books every day.

That's how I understand a programmer's work: not writing code, but solidifying knowledge. Code gets rewritten, languages fall out of use, tools get replaced generation after generation, but this work itself doesn't go out of date.

Every line you write is remembering something for your future self, for your colleagues, and now for AI too.
