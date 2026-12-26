---
title: "Orca 让你同时跑十个 agent,udctl 是怎么编排它们的"
description: "Orca 让你在一个窗口里同时跑好几个编程 agent。这篇讲 udctl(UnDercontrol)怎么编排一群 agent:身份、运行、协作与知识三层，以及为什么一切都是纯文本、带得走。"
authors: [lintao]
tags: [feature, story]
date: 2026-12-13
image: https://dl.udctl.com/features/blog/orca-agents-need-a-card/concept-3.png
---

最近 Orca 很火。它是 Stably AI 开源的一个桌面应用,MIT 许可，一句话说就是：在一个窗口里同时跑好几个编程 agent。Claude Code、Codex、OpenCode,只要是在终端里跑的 agent 都能接进来，每个 agent 有自己的 git worktree,互不干扰。10 月 18 日它登上过 GitHub 日榜第一，到 12 月 13 日已经有 17.8 万 star。

如果你同时开过三四个 Claude Code 窗口，就知道它为什么火。窗口一多，切来切去，谁在改哪个分支、谁把什么改坏了，全靠脑子记。

udctl(UnDercontrol)解决的也是「人怎么和一群 agent 一起干活」。我们从 2024 年 5 月就开始做 udctl,一路怎么演进过来的，写在 [History 页](https://udctl.com/history)上。这篇讲两件事:udctl 的 agent 编排是怎么分层的，以及我们为什么坚持一切皆代码。


<!-- truncate -->

## 一、agent 编排分三层

![udctl 的 agent 编排分三层：身份层是 Agent 和 Agent Team;运行层是一次运行，跑在服务器上或你机器上的 daemon 里，后者启动 claude、codex、opencode、gemini 这些命令行 agent;协作与知识层是卡上的评论线程和卡本身。agent 之间不直接通话，靠在线程里 @](https://dl.udctl.com/features/blog/orca-agents-need-a-card/concept-3.png)

**第一层是身份:agent 是谁。** 一个 Agent 有名字(你 @ 的就是它)、提示词、principles、技能，还有它能跑在哪：服务器、某个 daemon,或者固定一台机器;以及默认用哪个命令行 agent。几个 agent 可以组成 Agent Team,lead 一启动就拿到成员名单，把子任务交给对应的成员;成员自己也可以是另一个团队的 lead。这一层只描述身份，不管某一次运行。

**第二层是运行:这一次在哪跑。** agent 的每一次运行是一个会话，有两种跑法:

- **在服务器上。** 会话跑在 udctl 后端里，被 @ 或定时任务触发时跑一轮，用你自己的模型 key,电脑关着也行。适合查卡、建卡、写笔记这类不碰代码的活。
- **在你的机器上。** daemon(桌面版自带，或者任何一台机器跑 `ud daemon start`)开一个终端，启动这个 agent 绑定的命令行 agent:Claude Code、Codex、OpenCode、Gemini CLI 都行，用的是你机器上已有的登录，用量算在你自己的账号上。它有你的仓库、你的 shell。

> **更新(2026-12-24):** 从 v0.210.0(2026-12-24)起，在服务器上跑默认关闭，会话都跑在你的机器上。管理服务器的人可以重新打开它，见 [agent 在哪里运行](/docs/self-deployment#server-runtime)。

这一层管的是运行时的事：每次派工评论下面多一行回执，写明哪个 agent 接了、跑在哪台机器、哪个目录，起不来也写明原因;默认先挑你自己在线的机器;要更新一台机器，先 `ud cordon daemon <id>` 让它不再接新活，再 `ud drain daemon <id> --grace-period <时长>` 设期限，还在跑的 agent 会先被告知一次，把进度存成卡上的笔记再结束。

**第三层是协作与知识:跑完留下什么。** 这一层是卡和卡上的评论线程。需求写在卡的正文里，进度、提交哈希、测试结果写在笔记里，讨论在线程里。agent 之间不直接通话：一个 agent 在线程里 @ 另一个，就是派工;回复回到同一条线程。两个 agent 连续互回 30 条没有人说话，线程会自动停下并告诉你一次;从 v0.205.0 起，已经说完的线程也会自己关掉，有人还没回、有选项还没选的不动。

下面是官网上 udctl 会话总览的演示，用的是示例数据。左边是 agent,箭头是谁把活派给了谁:Alfred 派给 dev,dev 再派给 tester。中间每台机器一个框，框里是它上面的会话，标着 agent、用的 CLI 和模型、仓库和分支：你的 Mac 上两个会话在跑、一个在等输入，服务器上跑着 Alfred 的会话，旧笔记本离线。右边是卡和卡下面的线程。在跑的会话用绿色虚线连到它正在回复的线程，等输入的会话用灰色点线连。

![udctl 会话总览演示：左边 agent 之间的派工，中间每台机器上的会话，右边卡和线程](https://dl.udctl.com/features/blog/orca-agents-need-a-card/sessions-overview-zh.png)

分成三层，换掉其中一层不用动另外两层:

- **换命令行 agent,不换 agent。** 今天用 Claude Code,明天换 Codex,改的只是第一层里的默认命令;名字、提示词、技能都不变，卡和线程也不变。
- **换机器，不丢上下文。** 同一个 agent,这次跑在这台机器上，下次可以跑在另一台，或者跑在服务器上;下一个会话跑一条 `ud describe task <id>`,读到的是上一个会话留下的笔记。
- **会话结束，活还在。** 运行层的会话总会结束，第三层的卡和线程留在你自己部署的服务器上。我们自己做产品时，有一次一组 agent 没人守着干了大约 57 个小时，经过写在[这篇](https://udctl.com/blog/2026/12/05/you-decide-they-build)里。

## 二、一切皆代码

三层里的东西，在 udctl 里都是文本。任务和笔记是 Markdown 加一段 YAML frontmatter,看板、技能、agent 定义、定时任务是 YAML,都用同一个 `ud apply` 进出。

**我们向 Kubernetes 学，向最好的学。** 这套做法借自 Kubernetes:看板、技能这类 YAML 资源都套着同一个外壳,`apiVersion: ud/v1` 加一个 `kind`,比如 `kind: Board`;你写下想要的样子,`ud apply` 负责新建或更新;`ud api-resources` 列出所有资源类型和简写，和 `kubectl api-resources` 一样。上一节更新机器用的 `ud cordon` 和 `ud drain`,用法也和 Kubernetes 给节点停活的同名命令一样：先不接新活，再在宽限期内收尾。

这带来三个好处。

**数据不被绑定。** 格式是公开的：任务、笔记、看板、agent、技能等资源都有 JSON Schema,放在 MIT 许可的 [ud-schemas](https://github.com/oatnil-top/ud-schemas) 仓库里。任何一张卡都能 `ud describe task <id> -o apply` 导出成文件，改完再 apply 回去;`ud pull` / `ud push` 能把一个目录的卡和笔记同步到本地，放进 git,在两台服务器之间搬。服务器也是你自己部署的。

**任何 agent 可读可写。** `ud` 是一个普通命令行工具，没有插件。能执行 shell 的 agent,Claude Code、Codex、OpenCode,或者任何终端里的 agent,都能用它读写你的卡。从 udctl 派到你机器上的会话，`ud` 的用法已经在 agent 的系统提示里了。

**万一哪天不想用 udctl 了，东西都带得走。** 任务、笔记、agent 设定、技能，全是纯文本，都能导出:`ud get agents -o apply` 和 `ud get skills -o apply` 把 agent 和技能导成 YAML;`ud pull <目录>` 把一个目录下的卡、笔记和附件拉到本地，一张卡一个 .md 文件，文件名就是标题，笔记放在 notes/ 下，Obsidian 直接能打开。拉下来的是普通文件，别的 agent 用读写文件的本事就能改，你也可以把它们放进任何想用的软件。在本地改完,`ud push` 再把新建、修改、改名、删除的卡和笔记推回服务器。

**沉淀下来的纯文本，就是你的数据财富。** agent 每做一件事，都在卡上留下文本：为什么选这个方案、试过什么、测试结果。一套排查步骤好用，agent 把它 `ud apply` 成一个技能，之后每个 agent 都能用;分工不合理，就改 agent 定义;实例设置卡住了人，就改 `ud describe systemconfiglist -o apply` 导出的那份 YAML 里的一个键，再读回来核对。这些都是文本，存在你自己的服务器上，能导出、能进 git、能换一个 agent 接着读。用得越久，积累下来的东西越多，换工具也带得走。

## 试一下

1. 装 udctl 桌面版，它会自己登记成 daemon;或者 `npm install -g @oatnil/ud`,`ud login`,再 `ud daemon start`。
2. 建一个 agent,绑定你常用的 Claude Code 或 Codex。
3. 挑三件今天本来要自己做的小事，写成三张卡，各 @ 一次，然后去做别的事。

下载和文档在 udctl.com。
