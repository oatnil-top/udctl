/* udctl homepage demo: Chinese interface text (T) and workspace (data).
   Forked from the conversation-sidebar POC, artifact T7hd3kAx9DW8DmLzj2GjhE version 1796580012-b502.
   Same shape as data.en.js; ui.js reads only window.DEMO. Rules for anything written here
   (design note 4423e209 4.9): a line may say a part is not in the demo, where the visitor meets it;
   no line says the data is invented or the replies are prepared. Every capability a line mentions
   must exist in the product. Dates are never written out: rows carry minutes-ago, data() places them. */
window.DEMO = (function () {
var CN_MONTH = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二'];
var T = {
  docTitle: 'udctl',
  /* time */
  mins: function (n) { return n + ' 分钟'; },
  hours: function (n) { return n + ' 小时'; },
  yesterday: '昨天', today: '今天', justNow: '刚刚',
  date: function (d) { return (d.getMonth() + 1) + '月' + d.getDate() + '日'; },
  due: function (d) { return '截止 ' + T.date(d); },
  sep: '，', semi: '；',
  /* people */
  youShort: '你', onlyYou: '只有你',
  owns: function (n) { return n + ' 的'; },
  participants: function (names) { return '参与者：' + names.join('、'); },
  unsubscribed: '已退订', sub: '订阅', unsub: '退订',
  /* sidebar */
  waitN: function (n) { return n + ' 条等你回'; },
  runN: function (n) { return n + ' 个在跑'; },
  waitingChip: function (n) { return n + ' 条等你'; },
  pinnedPrefix: function (c) { return '置顶：' + c; },
  folderPrefix: function (f) { return '文件夹：' + f; },
  ended: '已结束', noneWaiting: '没有等你回的对话', noConvs: '还没有对话',
  openAllPage: '打开全部对话页',
  showAll: '显示全部',
  conv: '对话', newConv: '新对话', allConvs: '全部对话',
  vConv: '对话', vTree: '文件夹', vPages: '页面',
  expandSide: '展开侧栏', foldSide: '收起侧栏', search: '搜索', searchK: '搜索 (Ctrl K)', quickNote: '快速笔记',
  allPagesBlocks: '全部页面和块', all: '全部', machinesTip: '机器：2 台在线，1 台离线',
  dock: '固定在侧栏', dockTip: '固定后它就是展开的侧栏，一直显示；左上角的收起键可以再收回去',
  resizeTip: '拖动调整侧栏宽度', reset: '重置',
  machines: '机器', machinesOn: function (n) { return n + ' 台在线'; }, online: '在线', offline: '离线',
  locate: '定位当前卡', graph: '图谱', refresh: '刷新', openFull: '打开完整页', searchTree: '搜索文件夹和卡',
  pinned: '置顶', folders: '文件夹', unfiled: '未分类',
  /* product common.json explorer.unfiled, explorer.window.unfiledHint */
  unfiledTip: '没有路径的东西都在这里，不分类型。拖进文件夹就离开这里；它不是文件夹，不能删除或改名。',
  minimize: '最小化', maximize: '最大化', restore: '还原', close: '关闭', startWriting: '开始写作...', clear: '清除', save: '保存',
  searchPh: '搜索卡片、对话、文件', backToList: '回到列表',
  hints: { rail: '点右上角的收起键，这些 agent 会留在左边一列' },
  /* the words of the sessions row, a conversation row and Alfred's chat, copied from the product */
  foldRow: { running: function (n) { return n ? n + ' 个会话在跑' : '没有会话在跑'; }, idle: function (n) { return n + ' 个待命'; }, open: '展开：逐个列出在跑和待命的会话', close: '收起会话列表',
    overview: '全景图', overviewTip: '全景图：谁在哪台机器上干什么', railTip: function (n) { return n ? '全景图：' + n + ' 个会话在跑' : '全景图'; } },
  row: { waiting: '等你回', running: function (n) { return n + ' 在跑'; }, runningN: function (n) { return n + ' 个在跑'; }, last: function (n, x) { return n + ' · ' + x; }, pin: function (c) { return '置顶：' + c; }, unpin: function (c) { return '取消置顶：' + c; } },
  chat: { section: '直接对话', mine: function (x) { return '你：' + x; }, online: '在线', busy: '在忙', only: '只有这一个会话', answering: '正在回答', find: '找以前的', carries: '它带着什么', more: '更多',
    since: function (d) { return '从 ' + d + ' 开始，这是第一句'; }, banner: '它在忙。你发的会排在后面。', ph: function (n) { return '对 ' + n + ' 说'; }, direct: function (n) { return '直接发给 ' + n; } },
  /* card 20659489: copied from the product v0.212.0, never written here. al = common.json nav.sidebarView.agents (the agent list),
     sw = pages.json conversations.switch (the title switcher), tab = sessionTabs, workspace and main/index.js (session tabs), aq = alfredQuick */
  al: { title: 'Agent', all: function (n) { return '全部 ' + n + ' 个'; }, openPage: '打开 Agent 页：全部 agent、它们的设置、机器', page: 'Agent 页', add: '新增 agent',
    onlyWaiting: '只看在等你的', noneWaiting: '没有在等你的', waitingMany: function (n) { return n + ' 段等你'; }, asks: '等你选', asksMany: function (n) { return n + ' 个等你选'; }, asksTip: function (n) { return n + ' 个会话等你选'; }, running: '在跑', runningMany: function (n) { return n + ' 段在跑'; },
    said: function (n, x) { return n + '：' + x; }, none: '没有 agent 的对话', never: '还没说过话' },
  sw: { hint: '点开换一段，或找以前的', label: function (n) { return '和 ' + n + ' 的对话'; }, waitingMore: function (n) { return '还有 ' + n + ' 段等你'; }, goTo: function (c) { return '去「' + c + '」'; }, newWith: function (n) { return '和 ' + n + ' 开新对话'; },
    month: function (d, n, now) { return (d.getFullYear() === now.getFullYear() ? '' : d.getFullYear() + '年') + (d.getMonth() + 1) + '月' + (n ? '，' + n + ' 段' : ''); },
    ended: function (n) { return '已结束' + (n ? '，' + n + ' 段' : ''); }, older: '再取更早的', loading: '正在取更早的…', search: '按标题或卡名找', none: function (q) { return '没有找到「' + q + '」'; } },
  tab: { outside: function (side, n, waits) { return (side === 'l' ? '左边' : '右边') + '还有 ' + n + ' 个标签页' + (waits ? '，有会话在等你选' : ''); }, close: function (c) { return '关闭：' + c; }, waiting: '等你选', newWindow: '移到新窗口', toWindow: '移到窗口', toTab: '放回标签页', switchTask: '切换任务', board: '去看板', mainWindow: '在主窗口打开',
    askTitle: '结束这个会话？', askText: function (c) { return '「' + c + '」还没结束，关掉就停了。'; }, askEnd: '结束会话', askNo: '取消' },
  aq: { title: '问 Alfred', ph: '给 Alfred 发消息...', open: '打开完整对话', empty: '今天还没有对话。输入一句，或在跟进里点「就这条问」。' },
  gotIt: '知道了',
  /* all-conversations page and new conversation */
  fOpen: '没结束的', fNeed: '等你的', fAll: '全部',
  sendTo: '发给',
  firstLine: '第一句话', sayToEnter: function (n) { return '对 ' + n + ' 说点什么，回车发送'; },
  /* pages (note 4.3, 4.9) */
  pageEmpty: function (p) { return '「' + p + '」这一页在演示里是空的'; },
  backToConv: '回到对话',
  newAgent: '新建 agent', agentPageNote: '演示里只有 agent 这一节。',
  naName: '名字', naNamePh: '比如 release-notes', naPrinciples: '它该怎么做事(principles)', naPrinciplesPh: '一两句话说清它负责什么',
  naOmitted: '机器、命令行、技能在演示里不用选。', naCreate: '创建，然后去和它说第一句话',
  cardLabel: '卡片', notes: '笔记',
  /* the card head (product todolist.json status, cardHead; CardHeadRow.tsx): seven statuses in the product's order, '' = document */
  status: { 'todo': '待办', 'in-progress': '进行中', 'pending': '等待中', 'stale': '搁置', 'done': '已完成', 'archived': '已归档', '': '文档' },
  addTag: '标签', addTagPh: '添加标签', removeTag: function (t) { return '移除标签 ' + t; },
  changeStatus: function (s) { return '更改任务状态。当前状态：' + s; },
  defaultCardDesc: '这张卡在演示里没有正文。',
  /* conversation page */
  session: '会话', expand: '展开', unexpand: '收回侧边',
  thisTurn: function (n) { return n + ' · 这一轮'; }, thisConv: '这段对话',
  turnPending: '正在读你的消息和这段对话的上文。', noSession: '这段对话里还没有 agent 做过事，所以没有会话可看。',
  running: '在跑', termAria: '直接对这个会话输入', termPh: '直接对这个会话输入，回车发送', boxYes: '允许', boxNo: '不允许', boxAria: '这个会话在等你选', stop: '停止', sessionEnded: '这个会话已经结束',
  fullPage: '完整页面', mentioned: function (c) { return '对话刚提到「' + c + '」'; }, switchTo: '切过去', ignore: '忽略',
  paneFoot: '属性、附件、关联和其他讨论在完整页面里',
  pinnedTag: '已置顶', openCardRight: '在右边打开这张卡',
  stopTip: function (n) { return '让 ' + n + ' 停下'; }, clickToSee: '，点开看', seeSession: '看会话',
  resolve: '结束这段对话', reopen: '重新打开', more: '更多', pin: '置顶', unpin: '取消置顶',
  menu: [['重命名这段对话', '在新窗口打开'], ['交给另一个在跑的会话', '设为常驻对话'], ['改卡名', '切换运行位置', '管理 agent', '定时任务']],
  resolveAll: '结束对话并结束会话',
  sessionsHere: '这段对话里的会话',
  openedSession: function (n, t) { return n + ' 开了会话：' + t; }, view: '查看',
  answering: function (n) { return n + ' 正在回答'; }, recommended: '推荐',
  reply: '回复', noAgentHere: '这段对话里没有 agent',
  /* the 「发给」 row under the reply box, product pages.json conversations.page (ThreadReplyComposer.tsx, send-to-mentions.ts) */
  st: { lead: '发给', some: '这一条只发给', none: '这一条不发给任何 agent', all: '发给全部', allMuted: '这段对话里的 agent 都已退订',
    names: function (n) { return '发给 ' + n; }, sep: '、', more: function (n, count) { return n + ' 等 ' + count + ' 个'; },
    toggle: '只管这一条：点一下决定这条发不发给它，发出后恢复。不改订阅', summaryTip: '点开可以只为这一条选人。想让谁一直收不到，在页头退订' },
  attach: '添加附件', enterToSend: '回车发送', send: '发送',
  nyi: '演示里这一项没有接上',
  /* tabs */
  backTab: '后退(这一个标签页自己的历史)', back: '后退', forward: '前进', closeTab: '关闭标签页', newTab: '新标签页',
  noCard: '没挂在卡上',
  /* sessions (card 4bc39a0c, then 85aef998). Words copied from the product v0.205.0, never written here:
     sv = pages.json sessionsView, ov = common.json workspaceViewer.overview, nt = common.json conversations.newTab */
  idle: '待命', ask: '等你选',
  /* the auto tour (card 4d34dcff, note 8dc0db37 6): the label beside the fake pointer, and the footer's text key */
  tour: { label: '自动演示 · 点一下自己试', labelTouch: '自动演示 · 点一下自己试', replay: '重播演示', play: '播放演示' },
  sv: { running: '在跑', idle: '待命', ended: '结束了的会话' },
  ov: {
    title: '会话', views: ['全景', '列表', '历史'],
    agentsWorking: function (n) { return n + ' 个 agent 在干活'; },
    counts: function (r, i, o) { return r + ' 个会话在跑 · ' + i + ' 个待命 · ' + o + ' 台机器在线'; },
    only: function (n) { return '只看 ' + n; }, showAll: '取消只看',
    colAgents: 'AGENT', colMachines: '机器', colMachinesNote: '框里是在它上面跑的会话', colCards: '卡 · 线程',
    online: '在线', offline: '离线', serverState: '不在任何机器上', frameEmpty: '没有会话',
    frameCounts: function (r, i) { return r + ' 在跑 · ' + i + ' 待命'; },
    /* marks: English draws the short counts as the two marks plus numbers; Chinese keeps words (product frameCountsShort) */
    marks: false, runShort: function (n) { return n + ' 在跑'; }, idleShort: function (n) { return n + ' 待命'; },
    agentRunning: function (n) { return n + ' 个在跑'; }, agentIdle: function (n) { return n + ' 个待命'; },
    cardSessions: function (n) { return n + ' 个会话'; }, noSession: '现在没有会话',
    onlyAgentTip: function (n) { return '只看 ' + n + ' 的会话'; }, onlyMachineTip: function (n) { return '只看「' + n + '」上的会话'; },
    /* card 85aef998 (product v0.205.0 common.json workspaceViewer.overview): the board's hover text, embedded without
       「滚轮或」 since there a plain wheel scrolls the homepage (note 407c83e2 section 2) */
    boardTip: '鼠标停在任何一个上面，亮出和它连着的；点 agent 或机器名只看它的，点会话进它所在的对话，点卡打开这张卡，点线看派工原句；按 Esc 取消。按住 Ctrl/⌘ 滚轮或双指捏合缩放，滚轮或拖动空白处平移，双击空白处回到整张图',
    boardTipEmbed: '鼠标停在任何一个上面，亮出和它连着的；点 agent 或机器名只看它的，点会话进它所在的对话，点卡打开这张卡，点线看派工原句；按 Esc 取消。拖动空白处平移，双击空白处回到整张图',
    stRunning: '在跑', stAwaiting: '待命', stAsk: '等你选', up: function (u) { return '开了 ' + u; },
    upMinutes: function (n) { return n + ' 分钟'; }, upHours: function (n) { return n + ' 小时'; },
    worktree: '工作树',
    tipRepo: function (r) { return '仓库：' + r; }, tipRepoWorktree: function (r) { return '仓库：' + r + '(工作树)'; }, tipBranch: function (b) { return '分支：' + b; },
    threadAnswering: '在回复', threadWaiting: '等你回', threadEnter: '进去聊', threadTip: '打开这段对话',
    noLinks: '没有往来', capDispatch: function (k, a) { return k + ' · ' + a; }, capEnded: '派工 · 发起会话已结束', dispComment: '@派工',
    fromComment: '来自评论', popCard: function (t) { return '卡「' + t + '」'; }, popEnded: '发起的会话已结束', linkPair: function (f, t) { return f + ' → ' + t; },
    openThread: '打开线程', openCard: '打开卡', zoomIn: '放大', zoomOut: '缩小', zoomFit: '回到整张图居中', full: '全屏(Esc 退出)', unfull: '退出全屏',
    ringWorking: '绿框：在干活', ringWaiting: '黄框：在等你', ringStandby: '灰框：有会话待命', ringEnded: '虚线淡圈：会话已结束，但 2 小时内派过工',
    agentLinesTip: '停在这里画出它到每个会话的线', linkDispatchTip: '派工：箭头指向接活的一方',
    cardLinesTip: '卡下面是它的线程；从左边连进来的线落在会话所在的线程上(会话没绑对话时落在卡名上)。流动的绿线 = 正在这根线程里回复，灰点线 = 它最新的线程，没在干活，细灰线 = 还订阅着这根线程',
    frameTip: '框：一台机器(daemon)，框里是在它上面跑的会话', serverFrameTip: '虚线框：服务器，不在任何机器上'
  },
  nt: {
    modeChat: '对话', modeNote: '快速笔记', mode: '新标签页', agents: 'Agent', addAgent: '新增 agent',
    running: function (n) { return n + ' 个会话在跑'; },
    showAll: function (n) { return '显示全部 ' + n + ' 个'; }, showFewer: '收起',
    hintTab: '发出第一句后，这个标签页就变成这段对话。它有自己的一张对话卡，不挂在你已有的卡上。',
    hintPage: '发出第一句后，这个页面就变成这段对话。它有自己的一张对话卡，不挂在你已有的卡上。',
    goTo: '去别的页面', recentCards: '最近打开的卡', alreadyOpen: '已在标签页里',
    /* only the first half of the product's placeholder: handing a note to an @agent is not in the demo */
    notePh: '写点什么，第一行是标题', noteKeyHint: function (mod) { return '回车换行，' + mod + '+回车保存'; }, saveNote: '保存为卡'
  }
};


/* Words of the replies (design note 5.3, 5.4; engine.js holds the timing and what each script leaves behind).
   process: the terminal lines of a session. A reply with none (Alfred, the quote helper) shows no session.
   {text} {q20} {q40} {name} {amount} {cat} {left} are filled in by engine.js. Every capability a line names
   exists in the product: cards, handing work to an agent, a session on a machine, questions with options,
   expenses and budgets, reminders. Never a word saying the replies are prepared (4.9). */
var S = {
  where: { mac: '你的 Mac', server: '服务器' },
  suggest: ['提醒我周五前把报价单发出去', '导入第 200 行开始报错，找人看看', '现在都有谁在干活？'],
  peopleNote: '演示里同事不会回，试试 @ 一位 agent',
  termAck: '收到，接着做',
  money: {
    fmt: function (n, sym) { return (sym === '$' ? '$' : '¥') + n; },
    cats: { dining: '餐饮', transport: '交通', subs: '订阅', other: '日常' },
    left: function (n, sym) { return '这一项本月还剩 ' + S.money.fmt(n, sym); },
    over: function (n, sym) { return '这一项本月已经超出 ' + S.money.fmt(n, sym); }
  },
  scripts: {
    /* Alfred, A to F */
    A: { reply: '记下了，建了一张卡：[[card:{q20}]]。到时间我在这里提醒你。' },
    B: { reply: '交给 dev 了，它在你的 Mac 上开工。有结果它会在自己那段对话里问你。', handoff: '@dev {text}' },
    C: { reply: '现在有三件事在跑：dev 在修 [[card:导出按钮在窄屏上被遮住]]，dev 还在查 [[card:看板拖拽偶发丢卡]]，designer 在做 [[card:空状态统一]] 的勘察。' },
    D: { reply: '记了一笔 {amount}，归在本月预算「{cat}」下，{left}。' },
    E: { reply: '你好，我是 Alfred。我可以帮你记事、把活交给合适的 agent、看看大家都在忙什么。从下面挑一个试试？',
      choices: ['提醒我明天交周报', '登录页报错了，找人看看', '现在谁在干活？'] },
    F1: { reply: '记下了：「{q40}」' },
    F2: { reply: '好。要我把它交给哪位 agent，还是先放着？', choices: ['交给 dev', '先放着'] },
    F3: { reply: '收到。相关的东西我放在这张卡上了：[[card:{q20}]]' },
    'F2-dev': { reply: '交给 dev 了，排在它手上那件事后面。' },
    'F2-keep': { reply: '好，先放着，想起来再说。' },
    /* dev, in the conversation B opens for it */
    'B-dev': { process: ['$ git pull --ff-only', 'Already up to date.', '<dim>读卡：{q40}</dim>', '先写一条能复现的测试', '$ npm run test -- repro', '<err> FAIL </err> repro.test.ts  1 failed', '<dim>能复现。同一个函数里旁边还有一处同样的写法</dim>'],
      reply: '能复现了，要先修这一处还是连同旁边那个一起？', choices: ['先修这一处', '连同旁边那个一起'] },
    'B-dev-one': { process: ['$ git switch -c fix/repro', '只改报出来的这一处', '$ npm run test -- repro', '<ok>1 passed</ok>', '$ git commit -m "fix: the reported case"'], reply: '这一处修好了，测试通过，改动在合并请求 415。旁边那处我记在卡上了。' },
    'B-dev-both': { process: ['$ git switch -c fix/repro', '两处一起改', '$ npm run test', '<ok>214 passed</ok>', '$ git commit -m "fix: the reported case and its twin"', '已开合并请求 415'], reply: '两处都改了，214 条测试通过，改动在合并请求 415。' },
    /* the agents, two scripts each */
    'dev-1': { process: ['$ git pull --ff-only', 'Already up to date.', '<dim>按你说的改</dim>', '$ npm run test', '<ok>7 passed</ok>', '$ git commit -m "apply review notes"'], reply: '改好了，7 条测试通过，改动在合并请求 413。' },
    'dev-2': { process: ['$ git log --oneline -3', 'b81c2d0 board: keep order on refresh', '4e09a7f export: button follows content', '<dim>最近三次提交都没碰这一块</dim>', '$ npm run lint', '<ok>no problems</ok>'], reply: '看过了，最近三次提交都没碰这一块。下一步查哪里我写在卡上了。' },
    'tester-1': { process: ['$ git switch main && npm run test:regression', '<ok>38 passed</ok>', '<dim>主干没问题，换到改过的分支再跑一遍</dim>', '$ git switch - && npm run test:regression', '<ok>38 passed</ok>', '把报告挂到卡上'], reply: '回归跑完，38 条全过，报告挂在卡上了。' },
    'tester-2': { process: ['$ npm run test:smoke', ' 12 cases, 12 screenshots', '<ok>12 passed</ok>', '把截图放到卡上'], reply: '冒烟测试 12 条全过，截图放在卡上了。' },
    'arch-1': { process: ['$ ls design/', 'settings.fig  empty-states.fig', '<dim>读现有的两版草图</dim>', '两种做法：在列表里直接改，或者点开一个面板再改'], reply: '有两种做法：在列表里直接改，或者点开一个面板再改。你倾向哪个？', choices: ['在列表里直接改', '点开面板再改'] },
    'arch-1-a': { process: ['<dim>按「在列表里直接改」出稿</dim>', '$ ls design/', 'settings.fig  empty-states.fig  inline-edit.fig'], reply: '好，按在列表里直接改出稿，草图放在卡上了。' },
    'arch-1-b': { process: ['<dim>按「点开面板再改」出稿</dim>', '$ ls design/', 'settings.fig  empty-states.fig  panel-edit.fig'], reply: '好，按点开面板再改出稿，草图放在卡上了。' },
    'arch-2': { process: ['$ grep -rn "EmptyState" src --include=*.tsx | wc -l', '      23', '<dim>逐页截图，按有没有下一步动作分三类</dim>', '写勘察 note'], reply: '勘察写完了：23 处空状态分三类，note 在卡上。' },
    'rel-1': { process: ['$ git log --oneline v2.3.0..HEAD | wc -l', '      31', '<dim>31 处改动，按新增、改进、修复分三组</dim>', '写发布说明'], reply: '2.4.0 的发布说明写好了，在卡上，等你看过就发。' },
    'rel-2': { process: ['$ ls dist/', 'acme-2.4.0.dmg  acme-2.4.0.exe  acme-2.4.0.AppImage', '<dim>macOS、Windows、Linux 三个都在，逐个核对签名</dim>', '<ok>3 signed</ok>'], reply: '三个平台的安装包都打好了，你点头就发布。' },
    'docs-1': { process: ['$ grep -n "^## " docs/import.md', '<dim>缺「导入后怎么核对」这一节</dim>', '补写一节，截三张图', '<ok>build passed</ok>'], reply: '补好了一节，附三张截图，在卡上。' },
    'docs-2': { process: ['$ npm run docs:screenshots -- --check', ' 2 outdated', '重新截这两张'], reply: '两张过时的截图换掉了。' },
    'infra-1': { process: ['$ ./backup.sh --list | tail -1', '03:00  ok', '<dim>恢复到临时库试一次</dim>', '$ ./backup.sh --restore latest --to scratch', '<ok>restored</ok>'], reply: '昨晚那份备份是完整的，试着恢复了一次，没问题。' },
    'infra-2': { process: ['$ df -h /data', '/dev/disk1   38%', '<dim>按最近的增速，这个月用不满</dim>'], reply: '磁盘用了 38%，这个月不用扩。' },
    'blog-1': { process: ['<dim>读选题卡，先列提纲</dim>', '$ ls drafts/', 'outline.md', '按五节往下写', '$ wc -w drafts/post.md'], reply: '初稿写好了，1800 字，在卡上。' },
    'blog-2': { process: ['<dim>读初稿，想几个标题</dim>', '写进卡上，标出推荐的那个'], reply: '列了三个标题备选，推荐第二个，在卡上。' },
    'quote-1': { reply: '按新的用量重算了一版，总价又低了 2%，在卡上。' },
    'quote-2': { reply: '第三版和第四版的差别列成了一张表，在卡上。' },
    /* what the options in the two conversations that start waiting lead to */
    'export-flag': { process: ['$ git commit -m "export: behind the export-narrow flag"', '<ok>pushed</ok>'], reply: '好，先放在开关后面，开关名 export-narrow。' },
    'export-all': { process: ['$ git merge fix/export-narrow', '<ok>merged</ok>'], reply: '好，直接给所有人，已经合进 main。' },
    'settings-own': { process: ['<dim>通知单独一组，方案改成四组</dim>'], reply: '那就四组，通知单独一组，方案更新在卡上。' },
    'settings-merge': { process: ['<dim>通知并进账户，方案改成三组</dim>'], reply: '那就三组，通知并进账户，方案更新在卡上。' },
    /* an agent the visitor just created */
    'new-hello': { process: ['<dim>刚被建出来，还没有分工</dim>', '先打个招呼，问问该负责什么'], reply: '我是刚建的 {name}。你还没告诉我负责什么，先说说看。' }
  }
};

/* now: the moment the page opened; H: date helpers from ui.js; R: the row constructor */
function data(now, H, R) {
  var lastMonth = H.monthsBack(1).getMonth() + 1;
  var week = ['一', '二', '三', '四', '五'][Math.ceil(now.getDate() / 7) - 1];
  var REL = '2.4.0';
  var MEMBERS = {
    me:     { name: '你', kind: 'user', hue: 215 },
    alfred: { name: 'Alfred', kind: 'agent', owner: 'me', hue: 0, cli: 'claude·opus', dir: '~/alfred', direct: true,
      desc: '管家：说什么都行，它记着，再交给合适的 agent' },
    /* cli, repo, dir: what a session block on the overview writes on its lines 1 and 3 (card 85aef998); dir, where its
       sessions start, is written when there is no branch. desc: the new tab's one sentence, and an agent's row before anything was said */
    dev:    { name: 'dev', kind: 'agent', owner: 'me', hue: 220, cli: 'claude·opus', repo: 'acme/webapp', dir: '~/code/webapp',
      desc: '写代码、修缺陷，改完开合并请求' },
    tester: { name: 'tester', kind: 'agent', owner: 'me', hue: 150, cli: 'claude·sonnet', repo: 'acme/webapp', dir: '~/code/webapp',
      desc: '跑回归和冒烟测试，把报告挂在卡上' },
    arch:   { name: 'designer', kind: 'agent', owner: 'me', hue: 265, cli: 'claude·sonnet', repo: 'acme/design-system', dir: '~/code/design-system',
      desc: '出界面方案和草图' },
    rel:    { name: 'release', kind: 'agent', owner: 'me', hue: 28, cli: 'codex', repo: 'acme/webapp', dir: '~/code/webapp',
      desc: '写发布说明，核对安装包' },
    docs:   { name: 'docs', kind: 'agent', owner: 'me', hue: 190, cli: 'claude·sonnet', repo: 'acme/docs', dir: '~/code/docs',
      desc: '写帮助文档，换过时的截图' },
    infra:  { name: 'ops', kind: 'agent', owner: 'me', hue: 345, cli: 'codex', repo: 'acme/infra', dir: '~/code/infra',
      desc: '看备份、磁盘和部署' },
    blog:   { name: 'writer', kind: 'agent', owner: 'me', hue: 60, cli: 'claude·opus', dir: '~/writing',
      desc: '列选题，写博文初稿' },
    quote:  { name: '报价助手', kind: 'agent', owner: 'leo', hue: 300 },
    mia:    { name: 'Mia Chen', kind: 'user', hue: 340 },
    leo:    { name: 'Leo Park', kind: 'user', hue: 195 },
    lan:    { name: '周岚', kind: 'user', hue: 95 },
    aditi:  { name: 'Aditi Rao', kind: 'user', hue: 20 }
  };
  var ROWS = [
    /* Alfred: one direct chat for good, never a new conversation. A message's third item is how many minutes ago it was said */
    R('alfred', 'Alfred', null, 'me', ['me','alfred'], 2, ['alfred','已交给 dev，它在你的 Mac 上开工了。tester 的回归排在它后面，跑完我在这里告诉你。'], { direct: true, answering: 'alfred', turnSec: 48,
      msgs: [['me','下周三去上海的机票，帮我比一下价。', H.agoAt(4, 15, 24)],['alfred','三个航班的差价列在卡上了，中午那班最便宜。', H.agoAt(4, 15, 30)],
        ['me','周五上午十点提醒我交报销单。', H.agoAt(3, 9, 4)],['alfred','提醒已经设好，周五上午十点。', H.agoAt(3, 9, 5)],
        ['me','周报草稿第二段再短一点。', H.agoAt(2, 17, 20)],['alfred','删成两句了，在卡上。', H.agoAt(2, 17, 22)],
        ['me','这七张单据归一下。', H.agoAt(1, 18, 36)],['alfred','七张单据都归到 ' + lastMonth + ' 月报销里了。', H.agoAt(1, 18, 40)],
        ['me','把导出那张卡交给 dev，修完让 tester 回归。', 3],['alfred','已交给 dev，它在你的 Mac 上开工了。tester 的回归排在它后面，跑完我在这里告诉你。', 2]] }),
    R('export', '导出按钮在窄屏上被遮住', '导出按钮在窄屏上被遮住', 'me', ['me','dev','tester'], 9, ['dev','可以上线了。先放在开关后面，还是直接给所有人？'], { needBy: 'dev',
      sessions: [{ actor: 'dev', where: '你的 Mac', run: true, sec: 372, branch: 'fix/export-narrow' }, { actor: 'tester', where: '你的 Mac', run: false, sec: 161 }],
      msgs: [['me','@dev 窄屏下导出按钮被底部栏盖住了，修一下，修完让 @tester 回归。'],['dev','原因是底部栏用了固定定位，盖在按钮上面。已改成按钮跟着内容走，改动在合并请求 412。'],
        ['me','先别动桌面宽度的样子，只修窄屏。'],['dev','明白，只在 480 以下生效，桌面的样式一行不改。'],['me','底部栏滚动时还会出现吗？'],['dev','会，滚到页面底部时出现，中途不挡按钮。'],['me','320 宽的旧手机也看一下。'],['dev','320 下按钮文字会折行，我把「导出为表格」缩成「导出」，图标保留。'],['me','可以。深色模式下按钮的描边别太亮。'],['dev','已调，描边用和分隔线同一个颜色。'],['me','改完先别合，等回归。'],['dev','好，合并请求 412 标了「等回归」。'],['tester','开始跑导出回归，先在没修的版本上确认第 7 条会挂。'],['me','跑的时候把 320 宽也加进去。'],['tester','已加，第 7 条现在覆盖 360 和 320 两个宽度。'],
        ['tester','回归跑完，[[card:导出回归用例]] 里 38 条全过；没修之前第 7 条必挂，修后通过。'],['dev','可以上线了。@你 先放在开关后面，还是直接给所有人？']],
      choices: [['先放在开关后面', true], ['直接给所有人', false]] }),
    R('export2', '导出的文件名要不要带日期', '导出按钮在窄屏上被遮住', 'me', ['me','mia','dev'], 400, ['mia','带日期更好找，按天归档时不用再改名']),
    R('drag', 'bug: 看板拖拽偶发丢卡', '看板拖拽偶发丢卡', 'me', ['me','dev'], 31, ['dev','能复现了，十次里两次，正在缩小范围'], { answering: 'dev', sessions: [{ actor: 'dev', where: '办公室 Mac mini', run: true, sec: 1085, branch: 'fix/drag-drop-race', cwd: 'wt-drag', worktree: true }] }),
    R('dev-old', '登录后跳回首页', '登录后跳回首页', 'me', ['me','dev'], 4000, ['dev','已合并'], { status: 'resolved' }),
    /* long ago: the title switcher folds the open ones by month and the finished ones into its last row, and reads them a page at a time */
    R('dev-lag', '列表滚动时掉帧', '列表滚动掉帧', 'me', ['me','dev'], 26 * 1440, ['dev','长列表改成只画看得见的行，滚动不掉帧了'], { status: 'resolved' }),
    R('dev-copy', '复制链接没有提示', '复制链接加提示', 'me', ['me','dev'], 33 * 1440, ['dev','点了之后按钮会变成「已复制」']),
    R('dev-tz', '[日历] 跨时区差一天', '日历跨时区差一天', 'me', ['me','dev'], 58 * 1440, ['dev','按日期存，不再带时区，差一天的问题没了']),
    R('dev-csv', '表格导入支持逗号分隔', '表格导入', 'me', ['me','dev'], 66 * 1440, ['dev','逗号和制表符都认，样例文件在卡上'], { status: 'resolved' }),
    R('dev-dark', '深色模式下图表看不清', '深色模式图表', 'me', ['me','dev'], 71 * 1440, ['dev','坐标线和文字换成浅色，两种模式都看过了']),
    R('dev-fold', '侧栏收起后记住宽度', '侧栏宽度', 'me', ['me','dev'], 112 * 1440, ['dev','刷新之后还是上次拖的宽度']),
    R('dev-print', '打印时去掉侧栏', '打印样式', 'me', ['me','dev'], 128 * 1440, ['dev','只印正文，两页的样张在卡上'], { status: 'resolved' }),
    R('dev-undo', '删错了能撤销', '撤销删除', 'me', ['me','dev'], 151 * 1440, ['dev','删除后五秒内可以撤销，时间要不要再长一点']),
    R('dev-avatar', '头像上传后不刷新', '头像刷新', 'me', ['me','dev'], 186 * 1440, ['dev','换了文件名，不再读到旧的'], { status: 'resolved' }),
    R('dev-first', '先把开发环境跑起来', '开发环境', 'me', ['me','dev'], 215 * 1440, ['dev','一条命令能起，步骤写在卡上']),
    R('settings', 'UI 设计：设置页信息架构', '设置页重排', 'me', ['me','arch'], 14, ['arch','「通知」单独成组，还是并进「账户」？'], { needBy: 'arch', sessions: [{ actor: 'arch', where: '你的 Mac', idle: true, ask: true, waited: 14, sec: 0, branch: 'settings-ia', up: 42,
        box: { text: '「通知」放在哪一组？', opts: ['并进「账户」', '单独成组'], yes: '<ok>✓ 「通知」单独成组</ok>', no: '<ok>✓ 「通知」并进「账户」</ok>' } }],
      msgs: [['me','@designer 设置页现在十四个入口平铺，重排一下。'],['arch','方案写在这张卡的 note 里：十四个入口收成四组。@你 「通知」单独成组，还是并进「账户」？']],
      choices: [['单独成组', true], ['并进账户', false]] }),
    R('empty', '空状态插画方向', '空状态统一', 'me', ['me','arch','mia'], 62, ['mia','我倾向线稿那一版'], { answering: 'arch', sessions: [{ actor: 'arch', where: '你的 Mac', run: true, sec: 2490, branch: 'empty-states' }] }),
    R('login-reg', '登录页回归', '登录页改版', 'me', ['me','tester'], 300, ['tester','两处文案和设计稿对不上，列在卡上了'], { /* stopped at a permission box and nothing else of it waits: yellow by that alone (card f452a540) */
      sessions: [{ actor: 'tester', where: '你的 Mac', idle: true, ask: true, waited: 6, sec: 0, branch: 'login-copy', up: 6,
        box: { text: 'tester 想运行 npm run test:login', yes: '<ok>✓ 登录页回归 24 条全过</ok>', no: '<dim>没有运行，已跳过</dim>' } }] }),
    R('rel', REL + ' 发布说明', '发布 ' + REL, 'me', ['me','rel'], 1400, ['rel','发布说明写好了，等你看过就发'], { sessions: [{ actor: 'rel', where: '办公室 Mac mini', idle: true, sec: 0, branch: 'release/2.4.0', up: 180 }] }),
    R('docs-imp', '导入指南补一节', '导入指南', 'me', ['me','docs'], 1700, ['docs','已补「从表格导入」一节，三张截图']),
    R('infra-bk', '备份保留几天', '备份策略', 'me', ['me','infra'], 3100, ['infra','现在保留 14 天，改 30 天要多 6 GB']),
    R('blog-m', CN_MONTH[now.getMonth()] + '月博文选题', '博客排期', 'me', ['me','blog'], 4400, ['blog','三个选题列好了，推荐第二个']),
    R('demo', '周五演示怎么分工', '周五演示', 'mia', ['me','mia'], 180, ['mia','前半段的数据你来准备可以吗？'], { needBy: 'mia',
      msgs: [['mia','@你 周五演示我来讲后半段，前半段的数据你来准备可以吗？']] }),
    R('expense', '报销流程里少一步', '报销流程梳理', 'me', ['me','mia'], 2800, ['me','我补上了，你再看一眼']),
    R('quote3', '报价单第三版', '报价单', 'leo', ['me','leo','quote','mia'], 1300, ['quote','第三版按阶梯价重算了，总价降 4%'], {
      msgs: [['leo','@你 第三版我让报价助手重算了阶梯价，你看看折扣那一栏合不合理。'],['quote','第三版按阶梯价重算了，总价降 4%。'],['mia','折扣栏我没意见。']] }),
    R('contract', '合同模板的付款条款', '合同模板', 'leo', ['me','leo'], 5000, ['leo','按你说的改成 30 天了'], { status: 'resolved' }),
    R('onboard', '新人入职清单', '入职清单', 'lan', ['me','lan'], 240, ['lan','第二周那几项我再细化']),
    R('okr', '下季度目标初稿', '下季度目标', 'aditi', ['me','aditi','lan'], 2000, ['aditi','增长那一条的口径我们周一对一下']),
    R('memo', '周报要点先记这儿', '周报素材', 'me', ['me'], 95, ['me','导出修复、设置页重排、' + REL]),
    R('wait', '请哪位看看导入报错', '导入报错', 'me', ['me'], 7, ['me','从表格导入第 200 行开始报错，还没叫人'])
  ];
  /* what each session did, as the process pane shows it. Every session is a terminal.
     Commands and their output are the same in both languages; only the <dim> commentary lines differ. */
  var STREAMS = {
    'export:dev': { lines: ['$ git status --short', ' M src/components/export/ExportBar.tsx', ' M src/components/export/export-bar.css', '<dim>读 ExportBar.tsx：底部栏是 position: fixed，按钮在它下面</dim>', '改成按钮随内容流动，底部栏只在滚动到底时出现', '$ npm run test -- export', ' PASS  src/components/export/__tests__/export-bar.test.tsx (7 tests)', '<ok>7 passed</ok>', '$ git commit -m "export: button follows content on narrow screens"', '[fix/export-narrow 3f2a91c] export: button follows content on narrow screens', '已开合并请求 412，等 tester 回归', '<dim>回归通过。在卡上问了要不要放在开关后面，等回复</dim>'], start: 12 },
    'export:tester': { lines: ['<dim>先在没修的版本上跑第 7 条，确认它确实会挂</dim>', '$ git switch main && npm run test:export', ' 38 cases, 37 passed, <err>1 failed</err>', ' case 7: button hidden under bottom bar at 360px', '$ git switch fix/export-narrow && npm run test:export', '<ok>38 passed</ok>', '回归跑完，38 条用例全过；没修之前第 7 条必挂，修后通过'] },
    'drag:dev': { lines: ['$ npm run e2e -- kanban-drag --repeat 10', ' run 1/10  ok', ' run 2/10  ok', ' run 3/10  <err>FAIL</err> card c-118 missing after drop', ' run 4/10  ok', ' run 5/10  ok', ' run 6/10  ok', ' run 7/10  <err>FAIL</err> card c-204 missing after drop', ' run 8/10  ok', '<dim>两次都发生在拖动中途列表刷新的时候</dim>', '$ grep -n "refetch" src/pages/kanban/use-board.ts', '41:    refetch();  // on window focus', '<dim>怀疑：刷新回来的旧列表盖掉了还没落库的拖动</dim>', '加日志再跑十次确认', '$ npm run e2e -- kanban-drag --repeat 10', ' run 1/10  ok', ' run 2/10  ok'], start: 9 },
    'empty:arch': { lines: ['$ grep -rn "EmptyState" src --include=*.tsx | wc -l', '      23', '<dim>23 处空状态，其中 9 处有插画，14 处只有一句话</dim>', '$ ls src/assets/empty/', 'board.svg  calendar.svg  files.svg  inbox.svg', '<dim>4 张插画是两种画风：两张线稿，两张色块</dim>', '逐页截图，按「有没有下一步动作」分三类', '写勘察 note 中'], start: 5 },
    'settings:arch': { lines: ['$ ls design/settings/', 'groups-v1.fig  groups-v2.fig', '<dim>四组方案写进卡上的 note 了，等你定「通知」放哪</dim>'] },
    'rel:rel': { lines: ['$ git log --oneline v2.3.0..HEAD | wc -l', '      31', '<dim>发布说明草稿在卡上，等你看过</dim>'] }
  };
  var CARDS = {
    'Alfred · Ledger': { status: 'in-progress', due: '', tags: ['alfred'], desc: '这是 Alfred 的记忆账本，它替你记住的事写在这里。', notes: [] },
    '导出按钮在窄屏上被遮住': { status: 'in-progress', due: H.inDays(1), tags: ['bug', '导出'], desc: '手机宽度(360)下，导出页底部的固定栏盖住了「导出」按钮，点不到。桌面宽度正常。要求：按钮在任何宽度都点得到，不改桌面的样子。', notes: [['dev', '9 分钟前', '原因和改法：底部栏 position: fixed 盖住按钮，改为按钮随内容流动。合并请求 412。'], ['tester', '12 分钟前', '回归报告：38 条用例，修前第 7 条挂，修后全过。']] },
    '导出回归用例': { status: 'todo', due: '', tags: ['测试'], desc: '导出功能的 38 条回归用例清单，每次动导出相关代码后跑一遍。第 7 条覆盖窄屏下按钮是否可点。', notes: [['tester', '昨天', '第 7 条补了 360 和 320 两个宽度。']] },
    '设置页重排': { status: 'in-progress', due: H.inDays(5), tags: ['设计'], desc: '设置页现在十四个入口平铺。目标：收成四组，常用的在前，每组一句话说明。', notes: [['designer', '14 分钟前', '方案：账户、通知、外观、数据四组；「通知」是否单独成组待定。']] },
    '报价单': { status: 'in-progress', due: H.inDays(3), tags: ['销售'], desc: '给客户的年度报价单。第三版改用阶梯价：用量越大单价越低。', notes: [['报价助手', '昨天', '第三版：阶梯价三档，总价比第二版低 4%。']] }
  };
  /* the docked folder tree: cards live in folders by their path; `open` = expanded at start */
  var TREE = [
    { n: '产品', open: true, kids: [{ n: '导出', kids: [{ c: '导出按钮在窄屏上被遮住' }, { c: '导出回归用例' }] }, { n: '看板', kids: [{ c: '看板拖拽偶发丢卡' }] }, { c: '设置页重排' }, { c: '空状态统一' }] },
    { n: '发布', kids: [{ c: '发布 ' + REL }, { c: '导入指南' }] },
    { n: '团队', kids: [{ c: '入职清单' }, { c: '周五演示' }, { c: '下季度目标' }] },
    { n: '运维', kids: [{ c: '备份策略' }] }
  ];
  var PAGES = [['会话', 'grid'], ['看板', 'kanban'], ['日历', 'cal'], ['账户', 'bank'], ['文件', 'folder'], ['Agent 与机器', 'bot']];
  var BLOCKS = [
    { id: 'boards', label: '我的看板', icon: 'kanban', rows: [['产品看板'], [REL + ' 发布'], ['设计待办'], ['个人']] },
    { id: 'cards', label: '最近打开', icon: 'doc', rows: [['导出按钮在窄屏上被遮住'], ['设置页重排'], ['发布 ' + REL], ['入职清单'], ['周五演示']] },
    { id: 'accounts', label: '账户', icon: 'bank', rows: [['日常账户', 'CNY'], ['储蓄', 'CNY'], ['旅行基金', 'USD']] },
    { id: 'budget', label: '本月预算', icon: 'pig', action: '记一笔', rows: [['餐饮', '62%'], ['交通', '35%'], ['订阅', '104%', true]] },
    { id: 'files', label: '最近文件', icon: 'file', rows: [['导出回归报告.pdf', 'pdf'], ['设置页线框.png', 'png'], ['报价单第三版.xlsx', 'xlsx'], ['周报 ' + (now.getMonth() + 1) + '月第' + week + '周.md', 'md']] },
    { id: 'all', label: '更多页面', groups: [['任务', ['会话', '项目', '保存的查询', '时间线', '标签']], ['财务', ['交易', '物品', '周期支出', '预算']], ['资源', ['照片', '回收站']], ['自动化', ['定时任务', '队列任务']]] }
  ];
  return {
    MEMBERS: MEMBERS, ROWS: ROWS, STREAMS: STREAMS, CARDS: CARDS, TREE: TREE, PAGES: PAGES, BLOCKS: BLOCKS,
    MACHINES: [['你的 Mac', 'on', 'daemon'], ['办公室 Mac mini', 'on', 'daemon'], ['旧笔记本', 'off', '离线']],
    SEARCH_RESULTS: ['导出按钮在窄屏上被遮住', '设置页重排', '报价单第三版.xlsx'],
    TREE_PINS: ['发布 ' + REL, '设置页重排'],
    NEW_TAB_PAGES: ['文件夹', '日历', '搜索', '账户'],
    SESSION_TABS: ['export:dev', 'empty:arch', 'settings:arch'], PAGE_AGENTS: 'Agent 与机器', PAGE_SESSIONS: '会话', SERVER: S.where.server,
    ALFRED_CARD: 'Alfred · Ledger', SUGGEST_CARD: '导出回归用例',
    /* the overview's dispatch lines between agents (card 85aef998, note 407c83e2 section 2): who handed work to whom,
       from a comment on which card, in which conversation, the words, when. A script that opens another agent's
       session adds or renews one from Alfred (ui.js). fromKey / toKey: the two sessions (conversation:agent). */
    LINKS: [
      { from: 'alfred', to: 'dev', card: '导出按钮在窄屏上被遮住', conv: 'export', fromKey: 'alfred:alfred', toKey: 'export:dev', excerpt: '@dev 导出按钮在窄屏上被遮住，修完交 tester 回归', at: Date.now() - 12 * 60000 },
      { from: 'dev', to: 'tester', card: '导出按钮在窄屏上被遮住', conv: 'export', fromKey: 'export:dev', toKey: 'export:tester', excerpt: '@tester 回归导出，360 和 320 两个宽度都要', at: Date.now() - 6 * 60000 }
    ],
    /* the branch a script's session works on (its block's line 3); a script not listed gets none */
    BRANCHES: { 'B-dev': 'fix/import-line-200' }
  };
}
return { lang: 'zh', T: T, S: S, data: data };
})();
