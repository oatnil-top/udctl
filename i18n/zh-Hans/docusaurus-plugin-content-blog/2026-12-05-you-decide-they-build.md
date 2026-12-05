---
title: "没人盯着，AI agent 能自己干多久？"
description: "先谈清楚，拍板，然后走开。udctl（UnDercontrol）让你点选项代替写需求，结论写进卡，Alfred 每小时巡查一遍。上次做我们自己的产品，agent 没人守着干了大约 57 个小时。"
authors: [lintao]
tags: [feature, story]
date: 2026-12-05
image: https://dl.udctl.com/features/blog/you-decide-they-build/concept-1-workflow.png
---


<div style={{position: 'relative', paddingBottom: '56.25%', height: 0, overflow: 'hidden', marginBottom: '1rem'}}>
  <iframe
    src="https://player.bilibili.com/player.html?bvid=BV1XzkhzNE2i&autoplay=0&high_quality=1"
    title="你拍板，剩下的它们来"
    style={{position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 0}}
    allowFullScreen
  ></iframe>
</div>

B 站:[BV1XzkhzNE2i](https://www.bilibili.com/video/BV1XzkhzNE2i) · 英文版在 [YouTube](https://www.youtube.com/watch?v=BSdF3HnsQ44)

你大概也这样用过 AI agent。开三四个终端，Claude Code、Codex、OpenCode 或者别的终端 agent 在里面跑。它停下来问你一个问题，你去倒了杯水，它就一直等着。它跑偏了，你半小时后才发现。它说做完了，你一跑测试，红的。

所以你只好守着。agent 写代码的时候，你在看 agent 写代码。

这篇想回答一个问题：如果不守着，agent 能自己干多久？答案放在最后，是我们自己做 udctl (UnDercontrol) 时的一次实测。先说我们改了什么。只改了一件事：先谈清楚，拍板，然后走开。

<!-- truncate -->

下面用视频里那个例子来讲：给一个阅读应用加「离线阅读」。这是为了演示编的功能，后面那次实测做的是另一件事。

![先谈清楚，拍板，然后走开：三步各做什么](https://dl.udctl.com/features/blog/you-decide-they-build/concept-1-workflow.png)

## 你只回答选项，不用写需求文档

一开始，你只跟管家 Alfred 说一句话：加一个离线阅读。

但是一句话里，没说清的事很多。离线时改了内容，回到线上和别处的改动撞了，留哪个？存多少篇？占满了删谁？换成你自己去想，得先写一页需求。

所以 Alfred 把这些该你定的事摆成编号选项，每题带一个推荐。你点一下就算回答了。拿不准的，选推荐那个，或者回一句话说你的想法。

![Alfred 把要你定的事摆成选项，第 1 项带推荐(演示账号)](https://dl.udctl.com/features/blog/you-decide-they-build/02-options.png)

你花的力气，从「写清楚」变成「挑一个」。

## 设计的毛病在动工前被挑出来

但是初稿总有漏洞。写设计的 agent 自己看自己的稿子，看不出来。

所以设计 agent 写完，换一个底下用别的模型的 agent 来评审，专门挑毛病。评审意见回到同一个线程里，设计 agent 照着改出 v2。

但是评审的不是你。它挑得再细，也不知道你心里要的是什么。

所以你也提意见，一轮一轮改。视频里那张卡，评审一轮，你又提了两轮，到第三版才定稿，你回一句 Approved。定稿里写着：东西放在哪，一步一步怎么走，每一版改了什么。

这些事在写代码之前做完，改一段文字比改一堆代码便宜得多。

## 结论不会跟着聊天窗口一起丢

但是留在聊天里的结论会被忘掉。下周你自己都想不起来当时为什么这么定，接手的 agent 更不知道。

所以每个决定都写进卡的正文，写成完整的句子，流程用 Mermaid 画出来。卡的正文、笔记、评论用的是同一个 Markdown 编辑器，图、表、代码块都能直接放；这个编辑器在 udctl 里也用于笔记、支出、账户这些地方，不只是任务卡。

![卡正文里画出来的流程和验收判据(演示账号)](https://dl.udctl.com/features/blog/you-decide-they-build/03-decisions-on-card.png)

## 每张小卡都写着怎样算做完

但是一张大卡，agent 最容易跑偏。范围大了，它会自己补上你没要的东西，也会漏掉你要的。

所以把大卡拆成一张张小卡，每张写清楚怎样算做完：跑哪条测试、看到什么结果。agent 拿到的是一件有边界的事，验收的时候也有一条现成的尺子。

## 换一个 agent 接手，你不用再讲一遍

但是接手的 agent 什么都不记得。新会话开起来，上一个会话聊过什么，它一概不知。

所以评审意见和实测结果都记在卡的笔记里，带时间。谁接手都先读卡，读到的是同一份东西。你不用把来龙去脉再讲一遍。

## 说一声开工，派出去的活都有账

所以到了这一步，你在 Alfred 的窗口里说一声开工就行。

但是一个模型有它的盲区。同一个模型写代码又自己评审，容易在同一个地方看走眼。

所以不同的 agent 各管一段：有的排期验收，有的写代码，有的做复核，有的发版。每个 agent 自己配用哪个终端 agent，Claude Code、Codex、Gemini CLI、OpenCode 都行。我们那次有的底下是 Claude，有的是 Gemini。

派活就是在卡上提它一下。它在你的机器上醒来，先回一句收到，做完把结果写回卡上。Alfred 派出去的活、正在跟的事，都列在它的窗口里。

![Alfred 窗口里的 Follow-ups 和 Dispatched 两个列表(演示账号)](https://dl.udctl.com/features/blog/you-decide-they-build/04-alfred-window.png)

## 夜里卡住有人推一下，那个人不是你

但是没人盯着，agent 可能卡一整夜。等权限、等一个回答、进程悄悄退了，早上你才看到。

所以每个整点，Alfred 跑一遍定时任务，把所有会话和卡看一遍。谁卡住了，在它的卡上推一下。

这些都落在卡上，白纸黑字：整点任务、派工、收到、结果，还有那一下催促。你不用盯着；想看的话，点开那个 agent 的会话，它每一步都在终端里。

## 「做完了」要拿证据来换

但是 agent 说做完了，只是它说的。

所以验收有规矩：测试要先红后绿，先证明这条测试能抓到问题，再证明改完它过了；CI 也得是绿的，才算做完。验收时发现的新问题，当场开一张新卡，不塞进当前这张。

![笔记里的实测表：改之前三条测试都是 failed，改之后都是 passed(演示账号)](https://dl.udctl.com/features/blog/you-decide-they-build/05-red-then-green.png)

后面说的那次实测，主卡底下最后挂了 44 张子卡，其中不少是验收和复核时发现了问题，当场开出来的。

## 答案：两天两夜

回到开头的问题：没人盯着，它们自己干了多久？

上次做我们自己的产品，从 12 月 2 日下午到 12 月 4 日夜里，大约 57 个小时，两天两夜，没人守着。

udctl，你拍板，剩下的它们来。下载和文档在 [udctl.com](https://udctl.com)。
