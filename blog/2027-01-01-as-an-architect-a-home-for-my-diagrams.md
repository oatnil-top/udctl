---
title: "As an architect, I wanted a home for my diagrams. Now the AI draws them there."
description: "I say one line, and the AI reads the code, cards and notes before it draws. Changes happen in the chat, the old versions stay, and every draft lives in one place."
authors: [lintao]
tags: [story, feature]
date: 2027-01-01
image: https://udctl.com/features/blog/as-an-architect-a-home-for-my-diagrams/00-cover-en.png
---

As an architect, drawing diagrams is one of the most important things I do.

But the part that wears me down usually isn't the drawing. It's everything after.

Where do I keep this one? Which copy did I change last time? And where did I put that half-finished draft? You've probably seen a folder like this: "final", "final_2", "final_really". You open them one by one to find out which is which. By the time I've found the right file, I've lost the urge to draw.

I never found a good tool for keeping my diagrams and drafts, updating them, and looking through them later. What I wanted was simple: let something else take care of these small things, so I can focus on the drawing.

Then I wanted one more thing. Could the AI just draw it? It would save the diagram when it's done, and I'd click to see it. If something's wrong, I'd say so in the chat, it would make the change, and I'd see the result. And if I wanted an earlier version back, it would still be there.

I ran into every one of these problems myself. udctl (UnDercontrol) grew into what it is today by solving them.

<!-- truncate -->

## I say one line, and it draws

Take an ordering system. I say one line in the chat:

> Draw the ordering system with AWS and K8s icons, and put it in the Architecture folder.

And the AI gets to work.

What comes back is a draw.io file, so it can still be changed later. The cloud parts use AWS icons. Inside EKS, it uses Kubernetes' own: Ingress, Service, Deployment, Pod. Another architect can read it at a glance.

It's already in the Architecture folder, too. A new line shows up in the chat. I click it, and the diagram opens right beside the conversation. I talk on the left and look on the right.

![Left: the AI reads the deployment files in the repo. Right: the finished diagram of the ordering system, with AWS and Kubernetes icons.](/features/blog/as-an-architect-a-home-for-my-diagrams/01-read-then-draw-en.png)

*It reads first, then it draws. Redrawn interface with sample content.*

## Before it draws, it reads

When an AI draws an architecture diagram, my biggest fear is that it looks beautiful and is made up.

So what matters most is what it can read before it starts.

The requirements are on a card in udctl. What we've discussed is in the notes on that card. The deployment files are in the repo, and that repo is where the AI works. All that context usually sits in different places. Here, the AI can reach all of it.

So the things in the diagram come from somewhere. Three to ten replicas for the order service: that's in the deployment files. One Aurora database shared by Inventory and Orders: that's on the card. And when I want to be sure about something, I ask: where did this come from?

That's the diagram I want: one backed with real information, that I can stand behind when I present it.

![Left: the order service's 3 to 10 replicas, linked to two lines in a deployment file. Right: the Aurora database, linked to a sentence on the card.](/features/blog/as-an-architect-a-home-for-my-diagrams/02-where-it-comes-from-en.png)

*The replicas come from the code, the database from the card. The red frames, lines and labels were added to explain the picture.*

## Changes are one line, too

The diagram is there, and I spot something: the payment provider sits inside our cloud. It isn't ours. It has to move out.

The diagram is open next to the chat, so I don't have to explain which one I mean. I just say: "The payment provider isn't ours, move it outside the cloud."

It makes the change, and the diagram I have open turns into the new one by itself. I add one more line, "put a queue in front of notifications", and there's the queue.

I don't think about lining up boxes or where a line should bend. I think about where the boundary goes, and what should be split apart. That's where an architect's time belongs.

![On the left, three lines in the chat, each followed by a drawing or a change. On the right, the latest diagram.](/features/blog/as-an-architect-a-home-for-my-diagrams/03-say-it-in-the-chat-en.png)

*Three lines, from the first drawing to version 3. Redrawn interface with sample content.*

## The old versions stay

Architecture changes, and its diagrams change with it.

Every time I ask the AI to change a diagram, the previous version is kept. I open the version history and flip between the old one and the new one. If the old one was better, I restore it.

I can let the AI change things freely, because I can always go back.

![Left: version 1, with the payment provider inside the cloud. Right: version 3, with the provider outside and a queue in front of notifications.](/features/blog/as-an-architect-a-home-for-my-diagrams/04-old-versions-stay-en.png)

*Version 1 on the left, version 3 on the right. Redrawn interface with sample content.*

Drafts don't need a separate home, either. Drafts and finals live in one folder. I click one, and there it is. No file has to be called "final_really" again.

![Left: a pile of diagrams with nearly the same names. Right: one folder with the drafts and the finished diagram in a tidy list.](/features/blog/as-an-architect-a-home-for-my-diagrams/05-one-place-en.png)

*Before on the left, now on the right. Illustration with made-up file names.*

## Now I can focus

Looking back, what I wanted never changed. A place for my diagrams. A way back to the old versions. The small things taken care of.

It's just that, along the way, even the drawing became something I can say in one line.

My job is to think the system through. Once I have, I say it, and the diagram is there.

If you'd like to try it, install the [desktop app](https://udctl.com/download) and follow the [getting started guide](https://udctl.com/docs/getting-started) to connect the AI agent you already use. The first time you open a diagram, udctl offers the draw.io plugin. An admin installs it once, and everyone has it. It's free for one person and for teams of up to three. If you'd rather see it first, there's an [85-second film](https://youtube.com/shorts/Y3jfws4wy-w).

Which of your diagrams has copies you can no longer tell apart? Start with that one.

*AWS, Kubernetes and draw.io names and icons belong to their owners. udctl is not affiliated with them.*
