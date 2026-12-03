---
title: "笔记不用省着写：udctl 不数 block，你自己的 agent 也能直接读写"
description: "Notion 免费版一个人的空间最多 5,000 个 block。udctl（UnDercontrol）不数你的笔记：两条命令把一个 Markdown 文件夹推进来，Claude Code、Codex 或任何终端 agent 都能直接改。"
authors: [lintao]
tags: [feature, guide]
date: 2026-12-03
image: https://dl.udctl.com/features/blog/notes-without-a-block-limit/01-cover.jpg
---

如果你在用 Notion 免费版，有个数字一直在数。你加进去的每一块内容都算一个 block：一行字、一张图、表格里的一行。一个人的空间最多 5,000 个。到了上限，已有的内容还能看、能改，想加新内容就得升级;删掉一些内容，这个数字也不会降回来([Notion 帮助页](https://www.notion.com/help/understanding-block-usage)，2026-12-03 读取)。

写笔记的时候惦记着一个计数器，结果就是省着写，少记一行，少贴一张图，旧的不敢留。

这篇讲 udctl(UnDercontrol)里的另一种写法：笔记想写多少写多少，存下来的还是普通 Markdown，你自己的 agent 就能读、能写。

我们把这件事拍成了一支 63 秒的视频：[在 B 站观看](https://www.bilibili.com/video/BV173krzNEMm)。这篇是文字版，截图取自片中画面，里面的笔记是演示数据，照片是 CC0 授权的公开图片。

![封面：udctl 不数你的笔记，个人使用免费](https://dl.udctl.com/features/blog/notes-without-a-block-limit/01-cover.jpg)

<!-- truncate -->

## 想记就记，不用盯着角落里的数字

udctl 不按 block 算，也不按篇数算。一篇笔记在 udctl 里是一张卡，卡里的正文是一整篇 Markdown，表格、清单、图片都写在这一篇里，不会被拆成几十个计数单位。卡和卡下面的 note 没有条数上限。

所以你的屏幕角落里没有那个数字。旅行计划可以把每天的行程、订了没订都记进去，读书笔记可以把整段摘抄贴进来，十几年的日记可以一天一张卡。

这件事对 udctl 的托管版、桌面版和自己部署的服务器都一样，它们跑的是同一份后端。个人使用免费。

图片和附件另有额度。按代码现在的默认值，普通账号的文件总共 1 GB、单个文件最大 10 MB;管理员账号不受这个限制，服务器管理员也可以给单个账号调整额度。

## 已经有一个 Markdown 文件夹？两条命令推进来

不用一篇篇复制粘贴。任何一个装着普通 Markdown 文件的文件夹，都可以用 udctl 的命令行工具 `ud` 推进来：

```bash
cd ~/notes
ud init /notes/    # 把这个文件夹绑到 udctl 里的 /notes/ 路径
ud push            # 列出要推的变更，确认后推上去
```

拍片时我们用了一个 6,000 篇笔记的文件夹(按日期生成的演示日记，加几篇手写的笔记和 5 张图)。一次 `ud push`，最后一行是 `Pushed 6005 changes.`，6,000 篇笔记加 5 个图片文件。

![终端：ud push 最后一行是 Pushed 6005 changes.](https://dl.udctl.com/features/blog/notes-without-a-block-limit/02-push-6005.jpg)

推上去之后，每一篇变成一张卡，文件夹结构原样保留。在网页端的 Explorer 里，按年份分的文件夹和每个文件夹里的卡数都在。

![Explorer 面板：每年一个文件夹，每个里面 365 或 366 张卡](https://dl.udctl.com/features/blog/notes-without-a-block-limit/03-explorer.jpg)

笔记里用 `![[lisbon-rooftops.jpg]]` 这种双方括号写法引用的图片，和笔记一起推上去之后会自动接上，卡片里直接显示。

![Trip to Lisbon 卡：正文、照片和行程表在同一篇笔记里](https://dl.udctl.com/features/blog/notes-without-a-block-limit/04-card-with-photo.jpg)

以后在本机改了文件，再 `ud push` 一次;在网页或手机上改了，`ud pull` 拉回本机。

## 让你自己的 agent 帮你整理笔记，不用等 AI 额度

笔记还是 Markdown 文件，所以 Claude Code、Codex、OpenCode 或任何在终端里跑的 agent 都能直接读、直接改，不需要专门的插件或接口。

片子里的例子：在同一个笔记文件夹里，让 agent 给 `Projects/Garden shed.md` 加一份买搁板材料的清单。agent 改了这个 Markdown 文件，`ud push` 推上去，输出 `updated task: Garden shed`。截图里用的是 Claude Code，换成你常用的 agent 也是同一套做法。

![终端：agent 给 Garden shed.md 加了一份清单，ud push 更新了这张卡](https://dl.udctl.com/features/blog/notes-without-a-block-limit/05-agent-terminal.jpg)

打开网页端的 Garden shed 卡，agent 加的那段清单就在平面图下面。

![网页端的 Garden shed 卡，平面图下面是 agent 加的清单](https://dl.udctl.com/features/blog/notes-without-a-block-limit/06-agent-edit-on-card.jpg)

用的是你自己的 agent，额度跟着你自己的 agent 走，不会因为笔记软件里的 AI 次数用完而停下。作为对照：Notion 免费版和 Plus 版只有「a limited number of complimentary AI responses」，用完后要升级到 Business 或 Enterprise 才能继续用 Notion AI([AI FAQ](https://www.notion.com/help/notion-ai-faqs)、[试用额度说明](https://www.notion.com/help/complimentary-ai-responses));Business 版每人每月 1,500 个 Standard credits 和 500 个 Select credits，不结转，用完相关功能暂停到下月重置([AI credits 说明](https://www.notion.com/help/manage-your-ai-credits))。以上均为 2026-12-03 读取。

## 不只是笔记

udctl 的 Markdown 编辑器是共用的：任务卡、卡下面的 note、记账里的支出和账户备注，用的都是同一个编辑器、同一种 Markdown。推进来的笔记和你的待办、账本在一个地方，agent 读写它们的方式也一样。

## 开始

```bash
npm install -g @oatnil/ud   # Homebrew 也能装，要先 tap，步骤见 CLI 文档
ud login
cd ~/notes && ud init /notes/ && ud push
```

命令行的完整用法见 [CLI 文档](/docs/cli)，本地文件夹和 udctl 双向同步的细节见 [ud pull / push 那篇](/blog/2026/07/07/ud-pull-push)。不想用命令行，也可以先在 [app.udctl.com](https://app.udctl.com/#/login) 里直接写。
