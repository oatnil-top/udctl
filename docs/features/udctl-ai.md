---
sidebar_position: 12
description: From v0.210.0 Alfred and your agents answer from a machine you connect, so chatting with them needs no AI model in udctl. The AI provided by udctl.com is offered only on Personal-tier installs whose server is set to run agents itself.
---

# The AI Provided by udctl.com

**From v0.210.0 you do not need this to chat with Alfred.** Alfred and every other agent answer from a machine you have connected (the desktop app, or the `ud` daemon), using the agent CLI on that machine, such as Claude Code or Codex. By default the app no longer offers the AI provided by udctl.com.

It is offered only where the server itself is allowed to run agents, which is a setting that is off by default: `UD_SERVER_RUNTIME_ENABLED=true` (see [Where agents run](../self-deployment.md#server-runtime)). On such a server, an answer that the server writes needs an AI model. A Personal-tier install with no model of its own can turn on the AI provided by udctl.com instead of adding an API key. No sign-up is needed.

It is off until you turn it on. Before that, the app sends nothing to udctl.com.

The rest of this page describes a server with that setting on.

## If you turned it on before v0.210.0

After the upgrade, unless you set `UD_SERVER_RUNTIME_ENABLED=true`:

- Alfred answers from your connected machine, and your conversations are no longer sent to udctl.com.
- The "AI provided by udctl.com" row stays in **Settings > AI & models**, and the app still asks udctl.com for today's usage when you open that page or start a new conversation. To stop that too, click **Turn off** on the row.

## Who gets it, and where

- Only Personal-tier installs: the desktop app and single-user self-hosted instances. Pro and Max servers do not offer it.
- It is offered wherever a message to Alfred would be answered by the server and there is no model: in the first-run guide after you choose "Not yet, just chat", above the conversation input, in Alfred's quick input, and in **Settings > AI & models** when no provider is set up.
- Each place shows the same block with the two points below, a **Turn on** button and a **Use my own API key** button.

## Two things to know before you turn it on

1. **It has a daily limit.** Once today's allowance is used up, it stops until the next day; the allowance resets at 00:00 UTC. One Alfred answer can take several model calls. While it is on, the line above the conversation input shows what is left, for example "via udctl.com · 27 of 30 left today". There is also a daily cap per network and a daily total for udctl.com; when any of them runs out, Alfred says which one in the thread.
2. **Your conversation leaves this computer.** Once on, your conversation with Alfred and the cards Alfred reads to answer are sent to udctl.com and passed on to the model provider (Anthropic) to generate the answer.

## What is sent, and where

Only three kinds of request go to udctl.com, and only while the option is on:

| Request | When |
|---|---|
| Enroll | Once, when you click **Turn on**. udctl.com returns an anonymous access token that this install uses from then on. |
| Message | When Alfred answers you from the server. The request carries your conversation and the cards Alfred read. |
| Usage | When you open a conversation or the settings page, right after turning it on, and after an answer ends. |

There is no timer and no background heartbeat. The requests carry no machine ID, install ID, app version or local account name; the only identity is the anonymous token. udctl.com's access log records the source IP address and request time, not the conversation content.

Only answers written by the server use it: Alfred's, and the replies in your conversations. An agent that answers from your machine uses the agent CLI there, not this. Other AI features (AI actions on tasks, notes and images, receipt scanning, scheduled AI jobs) do not; they still need a provider of your own.

## Turn it off

Go to **Settings > AI & models** and click **Turn off** on the "AI provided by udctl.com" row. The access token stored on this computer is deleted and nothing more is sent to udctl.com. Turning it on again enrolls again.

## Use your own API key instead

Add your own provider in **Settings > AI & models** (see [Configure an AI provider](../howto/config-ai-provider.md)). Your own model takes priority automatically: the udctl.com row stays in the list as a fallback after it, and the line above the conversation input changes to "Using your own model · no udctl.com allowance used". You do not need to turn the udctl.com option off; turn it off only if you want no fallback.
