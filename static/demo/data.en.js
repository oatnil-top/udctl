/* udctl homepage demo: English interface text (T) and workspace (data).
   Forked from the conversation-sidebar POC, artifact T7hd3kAx9DW8DmLzj2GjhE version 1796580012-b502.
   Same shape as data.zh.js, same stories rewritten in English rather than translated line by line
   (design note 4423e209 6.2); people keep their names, 周岚 included (a cross-border team).
   Same rules as the Chinese file: a line may say a part is not in the demo where the visitor meets it;
   no line says the data is invented or the replies are prepared (4.9). Dates are never written out. */
window.DEMO = (function () {
var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
var MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
function pl(n, one, many) { return n + ' ' + (n === 1 ? one : many); }
var T = {
  docTitle: 'udctl',
  /* time */
  mins: function (n) { return n + ' min'; },
  hours: function (n) { return n + ' h'; },
  yesterday: 'Yesterday', today: 'Today', justNow: 'just now',
  date: function (d) { return MONTHS[d.getMonth()] + ' ' + d.getDate(); },
  due: function (d) { return 'Due ' + T.date(d); },
  sep: ', ', semi: '; ',
  /* people */
  youShort: 'Y', onlyYou: 'Only you',
  owns: function (n) { return n + "'s"; },
  participants: function (names) { return 'Participants: ' + names.join(', '); },
  unsubscribed: 'Muted', sub: 'Unmute', unsub: 'Mute',
  /* sidebar */
  waitN: function (n) { return n + ' waiting on you'; },
  runN: function (n) { return n + ' running'; },
  waitingChip: function (n) { return n + ' waiting'; },
  pinnedPrefix: function (c) { return 'Pinned: ' + c; },
  folderPrefix: function (f) { return 'Folder: ' + f; },
  ended: 'Ended', noneWaiting: 'Nothing waits on you', noConvs: 'No conversations yet',
  openAllPage: 'Open all conversations',
  showAll: 'Show all',
  conv: 'Conversation', newConv: 'New conversation', allConvs: 'All conversations',
  vConv: 'Chats', vTree: 'Folders', vPages: 'Pages',
  expandSide: 'Expand sidebar', foldSide: 'Collapse sidebar', search: 'Search', searchK: 'Search (Ctrl K)', quickNote: 'Quick note',
  allPagesBlocks: 'All pages and blocks', all: 'All', machinesTip: 'Machines: 2 online, 1 offline',
  dock: 'Pin to sidebar', dockTip: 'Pinned, it becomes the expanded sidebar and stays open; the collapse key at the top left folds it again',
  resizeTip: 'Drag to resize the sidebar', reset: 'Reset',
  machines: 'Machines', machinesOn: function (n) { return n + ' online'; }, online: 'online', offline: 'offline',
  locate: 'Reveal current card', graph: 'Graph', refresh: 'Refresh', openFull: 'Open full page', searchTree: 'Search folders and cards',
  pinned: 'Pinned', folders: 'Folders', unfiled: 'Unfiled',
  unfiledTip: 'Everything with no path is here, whatever its type. Drag it into a folder and it leaves here; this is not a folder, so it cannot be deleted or renamed.',
  minimize: 'Minimize', maximize: 'Maximize', restore: 'Restore', close: 'Close', startWriting: 'Start writing...', clear: 'Clear', save: 'Save',
  searchPh: 'Search cards, conversations, files', backToList: 'Back to the list',
  hints: { rail: 'Click the collapse key at the top right and these agents stay in a column on the left' },
  /* the words of the sessions row, a conversation row and Alfred's chat, copied from the product */
  foldRow: { running: function (n) { return n ? pl(n, 'session', 'sessions') + ' running' : 'No session running'; }, idle: function (n) { return n + ' on standby'; }, open: 'Expand: list the running and standby sessions', close: 'Collapse the session list',
    overview: 'Overview', overviewTip: 'Overview: who is doing what, on which machine', railTip: function (n) { return n ? 'Overview: ' + pl(n, 'session', 'sessions') + ' running' : 'Overview'; } },
  row: { waiting: 'Waiting on you', running: function (n) { return n + ' running'; }, runningN: function (n) { return n + ' running'; }, last: function (n, x) { return n + ' · ' + x; }, pin: function (c) { return 'Pin: ' + c; }, unpin: function (c) { return 'Unpin: ' + c; } },
  chat: { section: 'Direct chats', mine: function (x) { return 'You: ' + x; }, online: 'Online', busy: 'Busy', only: 'The only conversation', answering: 'Answering', find: 'Find earlier', carries: 'What it carries', more: 'More',
    since: function (d) { return 'Starts on ' + d + '; this is the first message'; }, banner: 'It is busy. What you send waits its turn.', ph: function (n) { return 'Say something to ' + n; }, direct: function (n) { return 'Goes straight to ' + n; } },
  /* card 20659489: copied from the product v0.212.0, never written here. al = common.json nav.sidebarView.agents (the agent list),
     sw = pages.json conversations.switch (the title switcher), tab = sessionTabs, workspace and main/index.js (session tabs), aq = alfredQuick */
  al: { title: 'Agent', all: function (n) { return 'All ' + n; }, openPage: 'Open the Agent page: every agent, their settings, machines', page: 'Agent page', add: 'Add an agent',
    onlyWaiting: 'Only who waits on you', noneWaiting: 'Nobody waits on you', waitingMany: function (n) { return n + ' waiting on you'; }, asks: 'Needs a choice', asksMany: function (n) { return n + ' need a choice'; }, asksTip: function (n) { return pl(n, 'session needs', 'sessions need') + ' a choice'; }, running: 'Running', runningMany: function (n) { return n + ' running'; },
    said: function (n, x) { return n + ': ' + x; }, none: 'Without an agent', never: 'Nothing said yet' },
  sw: { hint: 'Click to switch conversation or find an earlier one', label: function (n) { return 'Conversations with ' + n; }, waitingMore: function (n) { return n + ' more waiting on you'; }, goTo: function (c) { return 'Go to "' + c + '"'; }, newWith: function (n) { return 'New conversation with ' + n; },
    month: function (d, n, now) { return MONTHS_LONG[d.getMonth()] + (d.getFullYear() === now.getFullYear() ? '' : ' ' + d.getFullYear()) + (n ? ', ' + pl(n, 'conversation', 'conversations') : ''); },
    ended: function (n) { return 'Ended' + (n ? ', ' + pl(n, 'conversation', 'conversations') : ''); }, older: 'Load earlier ones', loading: 'Loading earlier ones…', search: 'Search by title or card', none: function (q) { return 'Nothing found for "' + q + '"'; } },
  tab: { outside: function (side, n, waits) { return pl(n, 'more tab', 'more tabs') + ' on the ' + (side === 'l' ? 'left' : 'right') + (waits ? ', a session needs a choice' : ''); }, close: function (c) { return 'Close: ' + c; }, waiting: 'Needs a choice', newWindow: 'Move to new window', toWindow: 'Move to window', toTab: 'Back to a tab', switchTask: 'Switch Task', board: 'Go to board', mainWindow: 'Open in main window',
    askTitle: 'End this session?', askText: function (c) { return '"' + c + '" has not finished. Closing it stops it.'; }, askEnd: 'End session', askNo: 'Cancel' },
  aq: { title: 'Ask Alfred', ph: 'Message Alfred...', open: 'Open full conversation', empty: 'No conversation today yet. Type a line, or pick "ask about this" on a follow-up.' },
  gotIt: 'Got it',
  /* all-conversations page and new conversation */
  fOpen: 'Open', fNeed: 'Waiting on you', fAll: 'All',
  sendTo: 'To',
  firstLine: 'First message', sayToEnter: function (n) { return 'Say something to ' + n + ', Enter to send'; },
  /* pages (note 4.3, 4.9) */
  pageEmpty: function (p) { return '"' + p + '" is empty in this demo'; },
  backToConv: 'Back to the conversation',
  newAgent: 'New agent', agentPageNote: 'The demo shows only the agents section.',
  naName: 'Name', naNamePh: 'e.g. release-notes', naPrinciples: 'How it should work (principles)', naPrinciplesPh: 'A sentence or two on what it is responsible for',
  naOmitted: 'No machine, CLI or skills to pick in the demo.', naCreate: 'Create and send it a first message',
  cardLabel: 'Card', notes: 'Notes',
  status: { 'todo': 'Todo', 'in-progress': 'In Progress', 'pending': 'Pending', 'stale': 'Stale', 'done': 'Completed', 'archived': 'Archived', '': 'Document' },
  addTag: 'Tag', addTagPh: 'Add a tag', removeTag: function (t) { return 'Remove tag ' + t; },
  changeStatus: function (s) { return 'Change task status. Current status: ' + s; },
  defaultCardDesc: 'This card has no description in the demo.',
  /* conversation page */
  session: 'Session', expand: 'Expand', unexpand: 'Back to the side',
  thisTurn: function (n) { return n + ' · this turn'; }, thisConv: 'This conversation',
  turnPending: 'Reading your message and the thread so far.', noSession: 'No agent has done anything in this conversation yet, so there is no session to show.',
  running: 'running', termAria: 'Type straight into this session', termPh: 'Type straight into this session, Enter to send', boxYes: 'Allow', boxNo: 'Deny', boxAria: 'This session needs a choice', stop: 'Stop', sessionEnded: 'This session has ended',
  fullPage: 'Full page', mentioned: function (c) { return 'The conversation just mentioned "' + c + '"'; }, switchTo: 'Switch', ignore: 'Ignore',
  paneFoot: 'Properties, attachments, links and other threads are on the full page',
  pinnedTag: 'Pinned', openCardRight: 'Open this card on the right',
  stopTip: function (n) { return 'Ask ' + n + ' to stop'; }, clickToSee: '. Click to see', seeSession: 'See sessions',
  resolve: 'End this conversation', reopen: 'Reopen', more: 'More', pin: 'Pin', unpin: 'Unpin',
  menu: [['Rename this conversation', 'Open in a new window'], ['Hand over to another running session', 'Keep as a standing conversation'], ['Rename the card', 'Change where it runs', 'Manage agents', 'Scheduled jobs']],
  resolveAll: 'End the conversation and its sessions',
  sessionsHere: 'Sessions in this conversation',
  openedSession: function (n, t) { return n + ' started a session: ' + t; }, view: 'View',
  answering: function (n) { return n + ' is answering'; }, recommended: 'Recommended',
  reply: 'Reply', noAgentHere: 'No agent in this conversation',
  st: { lead: 'Send to', some: 'This one only to', none: 'This one goes to no agent', all: 'Send to all', allMuted: 'Every agent in this conversation has unsubscribed',
    names: function (n) { return 'Send to ' + n; }, sep: ', ', more: function (n, count) { return n + ' and ' + (count - 2) + ' more'; },
    toggle: 'This message only: click to decide whether it goes to this agent. Resets after sending; does not change the subscription', summaryTip: 'Open to pick people for this message only. To keep someone from hearing at all, unsubscribe them in the header' },
  attach: 'Attach a file', enterToSend: 'Enter to send', send: 'Send',
  nyi: "This isn't wired up in the demo",
  /* tabs */
  backTab: "Back (this tab's own history)", back: 'Back', forward: 'Forward', closeTab: 'Close tab', newTab: 'New tab',
  noCard: 'Not on a card',
  /* sessions (card 4bc39a0c, then 85aef998): copied from the product v0.205.0, same sources as data.zh.js */
  idle: 'standby', ask: 'needs a choice',
  /* the auto tour (card 4d34dcff, note 8dc0db37 6): the label beside the fake pointer, and the footer's text key */
  tour: { label: 'Auto tour · click to take over', labelTouch: 'Auto tour · tap to take over', replay: 'Replay the tour', play: 'Play the tour' },
  sv: { running: 'Working', idle: 'Standby', ended: 'Ended sessions' },
  ov: {
    title: 'Sessions', views: ['Overview', 'List', 'History'],
    agentsWorking: function (n) { return pl(n, 'agent', 'agents') + ' working'; },
    counts: function (r, i, o) { return pl(r, 'session', 'sessions') + ' running · ' + i + ' on standby · ' + pl(o, 'machine', 'machines') + ' online'; },
    only: function (n) { return 'Only ' + n; }, showAll: 'Show all',
    colAgents: 'AGENTS', colMachines: 'MACHINES', colMachinesNote: 'each frame holds the sessions running on it', colCards: 'CARDS · THREADS',
    online: 'online', offline: 'offline', serverState: 'on no machine', frameEmpty: 'No sessions',
    frameCounts: function (r, i) { return r + ' running · ' + i + ' standby'; },
    marks: true, runShort: function (n) { return String(n); }, idleShort: function (n) { return String(n); },
    agentRunning: function (n) { return n + ' running'; }, agentIdle: function (n) { return n + ' on standby'; },
    cardSessions: function (n) { return pl(n, 'session', 'sessions'); }, noSession: 'No session now',
    onlyAgentTip: function (n) { return 'Only ' + n + "'s sessions"; }, onlyMachineTip: function (n) { return 'Only the sessions on ' + n; },
    boardTip: 'Point at anything to light what it connects to; click an agent or a machine name to see only its part, a session to open its conversation, a card to open the card, a line to read the dispatch; Esc lets go. Ctrl/Cmd + wheel or a pinch zooms, the wheel or dragging blank space pans, a double click on blank space goes back to the whole board',
    boardTipEmbed: 'Point at anything to light what it connects to; click an agent or a machine name to see only its part, a session to open its conversation, a card to open the card, a line to read the dispatch; Esc lets go. Dragging blank space pans, a double click on blank space goes back to the whole board',
    stRunning: 'Running', stAwaiting: 'Standby', stAsk: 'Needs a choice', up: function (u) { return 'up ' + u; },
    upMinutes: function (n) { return n + ' min'; }, upHours: function (n) { return n + ' h'; },
    worktree: 'worktree',
    tipRepo: function (r) { return 'Repository: ' + r; }, tipRepoWorktree: function (r) { return 'Repository: ' + r + ' (worktree)'; }, tipBranch: function (b) { return 'Branch: ' + b; },
    threadAnswering: 'Replying', threadWaiting: 'Waiting on you', threadEnter: 'Go in and talk', threadTip: 'Open this conversation',
    noLinks: 'No exchanges', capDispatch: function (k, a) { return k + ' · ' + a; }, capEnded: 'Sender ended', dispComment: 'Via @',
    fromComment: 'from a comment', popCard: function (t) { return 'Card 「' + t + '」'; }, popEnded: 'the sending session has ended', linkPair: function (f, t) { return f + ' → ' + t; },
    openThread: 'Open thread', openCard: 'Open card', zoomIn: 'Zoom in', zoomOut: 'Zoom out', zoomFit: 'Back to the whole board, centred', full: 'Fullscreen (Esc to leave)', unfull: 'Leave fullscreen',
    ringWorking: 'Green border: working', ringWaiting: 'Yellow border: waiting on you', ringStandby: 'Grey border: a session on standby', ringEnded: 'Faded dashed ring: its sessions ended, but it dispatched within 2 hours',
    agentLinesTip: 'Pointing here draws its lines to each of its sessions', linkDispatchTip: 'Dispatch: the arrow points at the agent taking the work',
    cardLinesTip: 'Under the card, its threads; lines in from the left end on the thread a session is in (on the card name when it is in none). Flowing green = answering in it now, grey dots = its newest thread, not working, thin grey = still listening on it',
    frameTip: 'Frame: one machine (daemon) and the sessions running on it', serverFrameTip: 'Dashed frame: the server, on no machine'
  },
  nt: {
    modeChat: 'Chat', modeNote: 'Quick note', mode: 'New tab', agents: 'Agents', addAgent: 'New agent',
    running: function (n) { return pl(n, 'session', 'sessions') + ' running'; },
    showAll: function (n) { return 'Show all ' + n; }, showFewer: 'Show fewer',
    hintTab: 'Once you send the first message, this tab becomes that conversation. It gets a conversation card of its own, not one of your cards.',
    hintPage: 'Once you send the first message, this page becomes that conversation. It gets a conversation card of its own, not one of your cards.',
    goTo: 'Go to', recentCards: 'Recently opened cards', alreadyOpen: 'Open in a tab',
    notePh: 'Write a note. The first line is its title.', noteKeyHint: function (mod) { return 'Enter for a new line, ' + mod + '+Enter to save'; }, saveNote: 'Save as card'
  }
};


/* Words of the replies, English (same keys and rules as data.zh.js; rewritten, not translated line by line). */
var S = {
  where: { mac: 'Your Mac', server: 'Server' },
  suggest: ['Remind me to send the quote by Friday', 'Import fails from row 200, get someone on it', 'Who is working on what right now?'],
  peopleNote: "Teammates don't reply in the demo. Try @-mentioning an agent.",
  termAck: 'Got it, carrying on',
  money: {
    fmt: function (n, sym) { return (sym === '¥' ? '¥' : '$') + n; },
    cats: { dining: 'Dining', transport: 'Transport', subs: 'Subscriptions', other: 'Everyday' },
    left: function (n, sym) { return S.money.fmt(n, sym) + ' left there this month'; },
    over: function (n, sym) { return 'that line is ' + S.money.fmt(n, sym) + ' over this month'; }
  },
  scripts: {
    A: { reply: 'Noted. I made a card: [[card:{q20}]]. I will remind you here when it is time.' },
    B: { reply: 'Handed to dev; it has started on your Mac. It will ask you in its own conversation once it knows more.', handoff: '@dev {text}' },
    C: { reply: 'Three things are running: dev is fixing [[card:Export button hidden on small screens]], dev is also digging into [[card:Cards vanish on board drag]], and designer is surveying for [[card:Unify empty states]].' },
    D: { reply: 'Recorded {amount} under the {cat} budget; {left}.' },
    E: { reply: 'Hi, I am Alfred. I can keep track of things for you, hand work to the right agent, and tell you who is busy with what. Pick one below to try?',
      choices: ['Remind me to send the weekly update tomorrow', 'The login page throws an error, get someone on it', 'Who is working right now?'] },
    F1: { reply: 'Noted: "{q40}"' },
    F2: { reply: 'Sure. Should I hand it to one of the agents, or leave it for now?', choices: ['Give it to dev', 'Leave it for now'] },
    F3: { reply: 'Got it. I put the related bits on this card: [[card:{q20}]]' },
    'F2-dev': { reply: 'Handed to dev, after the thing it is working on now.' },
    'F2-keep': { reply: 'OK, I will leave it until you come back to it.' },
    'B-dev': { process: ['$ git pull --ff-only', 'Already up to date.', '<dim>Reading the card: {q40}</dim>', 'Writing a test that reproduces it first', '$ npm run test -- repro', '<err> FAIL </err> repro.test.ts  1 failed', '<dim>Reproduced. The same function has the same pattern a few lines down</dim>'],
      reply: 'I can reproduce it. Fix just this spot first, or the one next to it as well?', choices: ['Just this spot', 'Both of them'] },
    'B-dev-one': { process: ['$ git switch -c fix/repro', 'Changing only the reported spot', '$ npm run test -- repro', '<ok>1 passed</ok>', '$ git commit -m "fix: the reported case"'], reply: 'Fixed that spot, the test passes, the change is in PR 415. I noted the other one on the card.' },
    'B-dev-both': { process: ['$ git switch -c fix/repro', 'Changing both spots', '$ npm run test', '<ok>214 passed</ok>', '$ git commit -m "fix: the reported case and its twin"', 'Opened PR 415'], reply: 'Both fixed, 214 tests pass, the change is in PR 415.' },
    'dev-1': { process: ['$ git pull --ff-only', 'Already up to date.', '<dim>Making the change you asked for</dim>', '$ npm run test', '<ok>7 passed</ok>', '$ git commit -m "apply review notes"'], reply: 'Done, 7 tests pass, the change is in PR 413.' },
    'dev-2': { process: ['$ git log --oneline -3', 'b81c2d0 board: keep order on refresh', '4e09a7f export: button follows content', '<dim>None of the last three commits touched this</dim>', '$ npm run lint', '<ok>no problems</ok>'], reply: 'Checked: none of the last three commits touched this. I wrote on the card where I will look next.' },
    'tester-1': { process: ['$ git switch main && npm run test:regression', '<ok>38 passed</ok>', '<dim>Main is fine. Same run on the fix branch</dim>', '$ git switch - && npm run test:regression', '<ok>38 passed</ok>', 'Attaching the report to the card'], reply: 'Regression done, all 38 pass. The report is on the card.' },
    'tester-2': { process: ['$ npm run test:smoke', ' 12 cases, 12 screenshots', '<ok>12 passed</ok>', 'Putting the screenshots on the card'], reply: 'All 12 smoke tests pass; the screenshots are on the card.' },
    'arch-1': { process: ['$ ls design/', 'settings.fig  empty-states.fig', '<dim>Reading the two existing sketches</dim>', 'Two ways: edit right in the list, or open a panel to edit'], reply: 'There are two ways to do it: edit right in the list, or open a panel to edit. Which do you prefer?', choices: ['Edit in the list', 'Open a panel'] },
    'arch-1-a': { process: ['<dim>Drawing it as editing in the list</dim>', '$ ls design/', 'settings.fig  empty-states.fig  inline-edit.fig'], reply: 'Editing in the list it is. The sketch is on the card.' },
    'arch-1-b': { process: ['<dim>Drawing it as a panel to edit in</dim>', '$ ls design/', 'settings.fig  empty-states.fig  panel-edit.fig'], reply: 'A panel it is. The sketch is on the card.' },
    'arch-2': { process: ['$ grep -rn "EmptyState" src --include=*.tsx | wc -l', '      23', '<dim>Screenshotting every page, sorting by whether there is a next step</dim>', 'Writing the survey note'], reply: 'Survey done: 23 empty states in three kinds. The note is on the card.' },
    'rel-1': { process: ['$ git log --oneline v2.3.0..HEAD | wc -l', '      31', '<dim>31 changes, sorted into added, improved and fixed</dim>', 'Writing the release notes'], reply: 'The 2.4.0 release notes are on the card. They go out once you have read them.' },
    'rel-2': { process: ['$ ls dist/', 'acme-2.4.0.dmg  acme-2.4.0.exe  acme-2.4.0.AppImage', '<dim>macOS, Windows and Linux are all here. Checking each signature</dim>', '<ok>3 signed</ok>'], reply: 'Installers for all three platforms are built. Say the word and I release.' },
    'docs-1': { process: ['$ grep -n "^## " docs/import.md', '<dim>No section on checking the data after an import</dim>', 'Writing it, with three screenshots', '<ok>build passed</ok>'], reply: 'Added the missing section with three screenshots. It is on the card.' },
    'docs-2': { process: ['$ npm run docs:screenshots -- --check', ' 2 outdated', 'Taking those two again'], reply: 'Replaced the two outdated screenshots.' },
    'infra-1': { process: ['$ ./backup.sh --list | tail -1', '03:00  ok', '<dim>Test-restoring it into a scratch database</dim>', '$ ./backup.sh --restore latest --to scratch', '<ok>restored</ok>'], reply: 'Last night\'s backup is complete. I test-restored it, all good.' },
    'infra-2': { process: ['$ df -h /data', '/dev/disk1   38%', '<dim>At the recent rate it will not fill up this month</dim>'], reply: 'The disk is 38% full, no need to grow it this month.' },
    'blog-1': { process: ['<dim>Reading the topic card, outline first</dim>', '$ ls drafts/', 'outline.md', 'Writing the five sections', '$ wc -w drafts/post.md'], reply: 'First draft is done, 1,800 words, on the card.' },
    'blog-2': { process: ['<dim>Reading the draft, thinking of titles</dim>', 'Writing them on the card with the one I recommend'], reply: 'Three title options are on the card. I recommend the second.' },
    'quote-1': { reply: 'Recalculated with the new volumes: the total is another 2% lower. It is on the card.' },
    'quote-2': { reply: 'The differences between versions three and four are in a table on the card.' },
    'export-flag': { process: ['$ git commit -m "export: behind the export-narrow flag"', '<ok>pushed</ok>'], reply: 'OK, behind a flag first. The flag is called export-narrow.' },
    'export-all': { process: ['$ git merge fix/export-narrow', '<ok>merged</ok>'], reply: 'OK, straight to everyone. It is merged into main.' },
    'settings-own': { process: ['<dim>Notifications as a group of its own, four groups</dim>'], reply: 'Four groups then, with Notifications on its own. The proposal on the card is updated.' },
    'settings-merge': { process: ['<dim>Notifications under Account, three groups</dim>'], reply: 'Three groups then, with Notifications under Account. The proposal on the card is updated.' },
    'new-hello': { process: ['<dim>Just created, no job yet</dim>', 'Saying hello and asking what I should look after'], reply: 'I am {name}, just created. You have not told me what I am responsible for yet. Tell me?' }
  }
};

/* now: the moment the page opened; H: date helpers from ui.js; R: the row constructor */
function data(now, H, R) {
  var lastMonth = MONTHS_LONG[H.monthsBack(1).getMonth()];
  var week = Math.ceil(now.getDate() / 7);
  var REL = '2.4.0';
  var MEMBERS = {
    me:     { name: 'You', kind: 'user', hue: 215 },
    alfred: { name: 'Alfred', kind: 'agent', owner: 'me', hue: 0, cli: 'claude·opus', dir: '~/alfred', direct: true,
      desc: 'Butler: tell him anything, he remembers it and finds the right agent' },
    dev:    { name: 'dev', kind: 'agent', owner: 'me', hue: 220, cli: 'claude·opus', repo: 'acme/webapp', dir: '~/code/webapp',
      desc: 'Writes code and fixes bugs, then opens a PR' },
    tester: { name: 'tester', kind: 'agent', owner: 'me', hue: 150, cli: 'claude·sonnet', repo: 'acme/webapp', dir: '~/code/webapp',
      desc: 'Runs regression and smoke tests, reports on the card' },
    arch:   { name: 'designer', kind: 'agent', owner: 'me', hue: 265, cli: 'claude·sonnet', repo: 'acme/design-system', dir: '~/code/design-system',
      desc: 'Interface proposals and sketches' },
    rel:    { name: 'release', kind: 'agent', owner: 'me', hue: 28, cli: 'codex', repo: 'acme/webapp', dir: '~/code/webapp',
      desc: 'Release notes and installer checks' },
    docs:   { name: 'docs', kind: 'agent', owner: 'me', hue: 190, cli: 'claude·sonnet', repo: 'acme/docs', dir: '~/code/docs',
      desc: 'Help pages and fresh screenshots' },
    infra:  { name: 'ops', kind: 'agent', owner: 'me', hue: 345, cli: 'codex', repo: 'acme/infra', dir: '~/code/infra',
      desc: 'Backups, disks and deploys' },
    blog:   { name: 'writer', kind: 'agent', owner: 'me', hue: 60, cli: 'claude·opus', dir: '~/writing',
      desc: 'Topics and first drafts of posts' },
    quote:  { name: 'Quote helper', kind: 'agent', owner: 'leo', hue: 300 },
    mia:    { name: 'Mia Chen', kind: 'user', hue: 340 },
    leo:    { name: 'Leo Park', kind: 'user', hue: 195 },
    lan:    { name: '周岚', kind: 'user', hue: 95 },
    aditi:  { name: 'Aditi Rao', kind: 'user', hue: 20 }
  };
  var EXPORT = 'Export button hidden on small screens';
  var ROWS = [
    /* Alfred: one direct chat for good, never a new conversation. A message's third item is how many minutes ago it was said */
    R('alfred', 'Alfred', null, 'me', ['me','alfred'], 2, ['alfred','Handed to dev; it has started on your Mac. The tester regression is queued after it; I will tell you here when it is done.'], { direct: true, answering: 'alfred', turnSec: 48,
      msgs: [['me','Compare flight prices to Boston for next Wednesday.', H.agoAt(4, 15, 24)],['alfred','The price gap between the three flights is on the card. The noon one is cheapest.', H.agoAt(4, 15, 30)],
        ['me','Remind me to file expenses on Friday at 10.', H.agoAt(3, 9, 4)],['alfred','Reminder set for Friday, 10 am.', H.agoAt(3, 9, 5)],
        ['me','Make the second paragraph of the weekly update shorter.', H.agoAt(2, 17, 20)],['alfred','Down to two sentences. It is on the card.', H.agoAt(2, 17, 22)],
        ['me','File these seven receipts.', H.agoAt(1, 18, 36)],['alfred','All seven receipts are filed under the ' + lastMonth + ' expense report.', H.agoAt(1, 18, 40)],
        ['me','Give the export card to dev, and once it is fixed have tester run the regression.', 3],['alfred','Handed to dev; it has started on your Mac. The tester regression is queued after it; I will tell you here when it is done.', 2]] }),
    R('export', EXPORT, EXPORT, 'me', ['me','dev','tester'], 9, ['dev','Ready to ship. Behind a flag first, or straight to everyone?'], { needBy: 'dev',
      sessions: [{ actor: 'dev', where: 'Your Mac', run: true, sec: 372, branch: 'fix/export-narrow' }, { actor: 'tester', where: 'Your Mac', run: false, sec: 161 }],
      msgs: [['me','@dev On narrow screens the bottom bar covers the export button. Please fix it, then have @tester run the regression.'],['dev','The bottom bar is position: fixed and sits on top of the button. The button now follows the content; the change is in PR 412.'],
        ['me','Leave the desktop layout alone, narrow screens only.'],['dev','Got it. It only applies below 480px, desktop styles are untouched.'],['me','Does the bottom bar still show up while scrolling?'],['dev','Only once you reach the bottom of the page, so it never covers the button on the way.'],['me','Check a 320px phone too.'],['dev','At 320 the label wrapped, so "Export as spreadsheet" becomes "Export"; the icon stays.'],['me','Fine. Keep the button border subtle in dark mode.'],['dev','Done, the border now uses the divider color.'],['me','Do not merge yet, wait for the regression.'],['dev','OK, PR 412 is labelled "waiting for regression".'],['tester','Starting the export regression. First confirming case 7 fails on the unfixed build.'],['me','Add 320px while you are at it.'],['tester','Added. Case 7 now covers 360 and 320.'],
        ['tester','Regression done: all 38 cases in [[card:Export regression cases]] pass. Case 7 failed before the fix and passes after it.'],['dev','Ready to ship. @You behind a flag first, or straight to everyone?']],
      choices: [['Behind a flag first', true], ['Straight to everyone', false]] }),
    R('export2', 'Should export file names include the date?', EXPORT, 'me', ['me','mia','dev'], 400, ['mia','A date makes them easier to find when you file them by day']),
    R('drag', 'bug: Cards sometimes vanish when dragged on the board', 'Cards vanish on board drag', 'me', ['me','dev'], 31, ['dev','Reproduced, 2 runs out of 10. Narrowing it down'], { answering: 'dev', sessions: [{ actor: 'dev', where: 'Office Mac mini', run: true, sec: 1085 , branch: 'fix/drag-drop-race', cwd: 'wt-drag', worktree: true }] }),
    R('dev-old', 'Login bounces back to the home page', 'Login bounces to home', 'me', ['me','dev'], 4000, ['dev','Merged'], { status: 'resolved' }),
    /* long ago: the title switcher folds the open ones by month and the finished ones into its last row, and reads them a page at a time */
    R('dev-lag', 'List drops frames while scrolling', 'List drops frames', 'me', ['me','dev'], 26 * 1440, ['dev','Only the visible rows are drawn now; scrolling is smooth'], { status: 'resolved' }),
    R('dev-copy', 'Copy link gives no feedback', 'Feedback on copy link', 'me', ['me','dev'], 33 * 1440, ['dev','The button now turns into "Copied"']),
    R('dev-tz', '[calendar] Off by one day across time zones', 'Calendar off by one day', 'me', ['me','dev'], 58 * 1440, ['dev','Stored as a plain date without a time zone; the extra day is gone']),
    R('dev-csv', 'Accept comma separated files on import', 'Spreadsheet import', 'me', ['me','dev'], 66 * 1440, ['dev','Commas and tabs both work; a sample file is on the card'], { status: 'resolved' }),
    R('dev-dark', 'Charts are hard to read in dark mode', 'Charts in dark mode', 'me', ['me','dev'], 71 * 1440, ['dev','Axis lines and labels are lighter now; checked in both modes']),
    R('dev-fold', 'Remember the sidebar width after folding', 'Sidebar width', 'me', ['me','dev'], 112 * 1440, ['dev','A reload keeps the width you dragged it to']),
    R('dev-print', 'Leave the sidebar out of print', 'Print styles', 'me', ['me','dev'], 128 * 1440, ['dev','Only the text prints; a two-page sample is on the card'], { status: 'resolved' }),
    R('dev-undo', 'Undo a wrong delete', 'Undo delete', 'me', ['me','dev'], 151 * 1440, ['dev','You have five seconds to undo. Should it be longer?']),
    R('dev-avatar', 'New avatar does not show after upload', 'Avatar refresh', 'me', ['me','dev'], 186 * 1440, ['dev','The file gets a new name now, so the old one is never read'], { status: 'resolved' }),
    R('dev-first', 'Get the dev setup running', 'Dev setup', 'me', ['me','dev'], 215 * 1440, ['dev','One command starts it; the steps are on the card']),
    R('settings', 'design: Settings page structure', 'Settings page regroup', 'me', ['me','arch'], 14, ['arch','Should "Notifications" be its own group, or go under "Account"?'], { needBy: 'arch', sessions: [{ actor: 'arch', where: 'Your Mac', idle: true, ask: true, waited: 14, sec: 0, branch: 'settings-ia', up: 42,
        box: { text: 'Where does "Notifications" go?', opts: ['Into "Account"', 'A group of its own'], yes: '<ok>✓ "Notifications" is a group of its own</ok>', no: '<ok>✓ "Notifications" goes into "Account"</ok>' } }],
      msgs: [['me','@designer The settings page lists fourteen entries flat. Please regroup them.'],['arch','The proposal is in a note on this card: fourteen entries in four groups. @You should "Notifications" be its own group, or go under "Account"?']],
      choices: [['Its own group', true], ['Under Account', false]] }),
    R('empty', 'Direction for empty-state illustrations', 'Unify empty states', 'me', ['me','arch','mia'], 62, ['mia','I lean towards the line-art version'], { answering: 'arch', sessions: [{ actor: 'arch', where: 'Your Mac', run: true, sec: 2490 , branch: 'empty-states' }] }),
    R('login-reg', 'Login page regression', 'Login page redesign', 'me', ['me','tester'], 300, ['tester','Two labels do not match the mockup, listed on the card'], { /* stopped at a permission box and nothing else of it waits: yellow by that alone (card f452a540) */
      sessions: [{ actor: 'tester', where: 'Your Mac', idle: true, ask: true, waited: 6, sec: 0, branch: 'login-copy', up: 6,
        box: { text: 'tester wants to run npm run test:login', yes: '<ok>✓ Login page regression: all 24 pass</ok>', no: '<dim>Not run, skipped</dim>' } }] }),
    R('rel', REL + ' release notes', 'Release ' + REL, 'me', ['me','rel'], 1400, ['rel','Release notes are written. They go out once you have read them'], { sessions: [{ actor: 'rel', where: 'Office Mac mini', idle: true, sec: 0 , branch: 'release/2.4.0', up: 180 }] }),
    R('docs-imp', 'One more section for the import guide', 'Import guide', 'me', ['me','docs'], 1700, ['docs','Added "Importing from a spreadsheet" with three screenshots']),
    R('infra-bk', 'How long to keep backups', 'Backup policy', 'me', ['me','infra'], 3100, ['infra','We keep 14 days now. 30 days needs another 6 GB']),
    R('blog-m', MONTHS_LONG[now.getMonth()] + ' blog topics', 'Blog schedule', 'me', ['me','blog'], 4400, ['blog','Three topics listed, I recommend the second']),
    R('demo', 'Who does what in the Friday demo', 'Friday demo', 'mia', ['me','mia'], 180, ['mia','Could you prepare the numbers for the first half?'], { needBy: 'mia',
      msgs: [['mia','@You I will present the second half of the Friday demo. Could you prepare the numbers for the first half?']] }),
    R('expense', 'A step is missing from the expense flow', 'Expense flow', 'me', ['me','mia'], 2800, ['me','Added it, have another look']),
    R('quote3', 'Quote, third version', 'Customer quote', 'leo', ['me','leo','quote','mia'], 1300, ['quote','Version three uses tiered pricing; the total is 4% lower'], {
      msgs: [['leo','@You I had the quote helper redo the tiered pricing for version three. Does the discount column look right to you?'],['quote','Version three uses tiered pricing; the total is 4% lower.'],['mia','The discount column looks fine to me.']] }),
    R('contract', 'Payment terms in the contract template', 'Contract template', 'leo', ['me','leo'], 5000, ['leo','Changed to 30 days as you said'], { status: 'resolved' }),
    R('onboard', 'Onboarding checklist for new hires', 'Onboarding checklist', 'lan', ['me','lan'], 240, ['lan','I will flesh out the week-two items']),
    R('okr', 'Next quarter goals, first draft', 'Next quarter goals', 'aditi', ['me','aditi','lan'], 2000, ['aditi',"Let's agree on Monday how we measure growth"]),
    R('memo', 'Notes for the weekly update', 'Weekly update notes', 'me', ['me'], 95, ['me','Export fix, settings regroup, ' + REL]),
    R('wait', 'Someone should look at the import error', 'Import error', 'me', ['me'], 7, ['me','Spreadsheet import fails from row 200, nobody on it yet'])
  ];
  /* commands and their output are the same as in the Chinese file; only the <dim> commentary lines differ */
  var STREAMS = {
    'export:dev': { lines: ['$ git status --short', ' M src/components/export/ExportBar.tsx', ' M src/components/export/export-bar.css', '<dim>Reading ExportBar.tsx: the bottom bar is position: fixed, the button sits under it</dim>', 'The button now flows with the content; the bottom bar only appears at the end of the page', '$ npm run test -- export', ' PASS  src/components/export/__tests__/export-bar.test.tsx (7 tests)', '<ok>7 passed</ok>', '$ git commit -m "export: button follows content on narrow screens"', '[fix/export-narrow 3f2a91c] export: button follows content on narrow screens', 'Opened PR 412, waiting for the tester regression', '<dim>Regression passed. Asked on the card whether to ship behind a flag, waiting</dim>'], start: 12 },
    'export:tester': { lines: ['<dim>Case 7 on the unfixed build first, to make sure it really fails</dim>', '$ git switch main && npm run test:export', ' 38 cases, 37 passed, <err>1 failed</err>', ' case 7: button hidden under bottom bar at 360px', '$ git switch fix/export-narrow && npm run test:export', '<ok>38 passed</ok>', 'Regression done: all 38 cases pass. Case 7 failed before the fix and passes after it'] },
    'drag:dev': { lines: ['$ npm run e2e -- kanban-drag --repeat 10', ' run 1/10  ok', ' run 2/10  ok', ' run 3/10  <err>FAIL</err> card c-118 missing after drop', ' run 4/10  ok', ' run 5/10  ok', ' run 6/10  ok', ' run 7/10  <err>FAIL</err> card c-204 missing after drop', ' run 8/10  ok', '<dim>Both failures happen when the list refreshes mid-drag</dim>', '$ grep -n "refetch" src/pages/kanban/use-board.ts', '41:    refetch();  // on window focus', '<dim>Suspect: the refreshed stale list overwrites a drag that has not been saved yet</dim>', 'Adding logs and running ten more times to confirm', '$ npm run e2e -- kanban-drag --repeat 10', ' run 1/10  ok', ' run 2/10  ok'], start: 9 },
    'empty:arch': { lines: ['$ grep -rn "EmptyState" src --include=*.tsx | wc -l', '      23', '<dim>23 empty states: 9 with an illustration, 14 with just a sentence</dim>', '$ ls src/assets/empty/', 'board.svg  calendar.svg  files.svg  inbox.svg', '<dim>The 4 illustrations come in two styles: two line art, two flat color</dim>', 'Screenshotting every page, sorting into three kinds by whether there is a next step', 'Writing the survey note'], start: 5 },
    'settings:arch': { lines: ['$ ls design/settings/', 'groups-v1.fig  groups-v2.fig', '<dim>The four-group proposal is in the note on the card; waiting on where Notifications goes</dim>'] },
    'rel:rel': { lines: ['$ git log --oneline v2.3.0..HEAD | wc -l', '      31', '<dim>The release notes draft is on the card, waiting for your read</dim>'] }
  };
  var CARDS = {};
  CARDS['Alfred · Ledger'] = { status: 'in-progress', due: '', tags: ['alfred'], desc: "Alfred's memory ledger: what he remembers for you is written here.", notes: [] };
  CARDS[EXPORT] = { status: 'in-progress', due: H.inDays(1), tags: ['bug', 'export'], desc: 'At phone width (360px) the fixed bar at the bottom of the export page covers the "Export" button, so it cannot be tapped. Desktop is fine. Goal: the button can be reached at any width, desktop unchanged.', notes: [['dev', '9 min ago', 'Cause and fix: the position: fixed bottom bar covered the button; the button now flows with the content. PR 412.'], ['tester', '12 min ago', 'Regression report: 38 cases, case 7 failed before the fix, all pass after it.']] };
  CARDS['Export regression cases'] = { status: 'todo', due: '', tags: ['testing'], desc: 'The 38 regression cases for export, run after every change to export code. Case 7 checks the button can be tapped on narrow screens.', notes: [['tester', 'Yesterday', 'Case 7 now covers 360 and 320.']] };
  CARDS['Settings page regroup'] = { status: 'in-progress', due: H.inDays(5), tags: ['design'], desc: 'The settings page lists fourteen entries flat. Goal: four groups, the common ones first, one line explaining each group.', notes: [['designer', '14 min ago', 'Proposal: Account, Notifications, Appearance, Data; whether Notifications stands alone is open.']] };
  CARDS['Customer quote'] = { status: 'in-progress', due: H.inDays(3), tags: ['sales'], desc: 'The yearly quote for a customer. Version three switches to tiered pricing: the more they use, the lower the unit price.', notes: [['Quote helper', 'Yesterday', 'Version three: three price tiers, total 4% below version two.']] };
  var TREE = [
    { n: 'Product', open: true, kids: [{ n: 'Export', kids: [{ c: EXPORT }, { c: 'Export regression cases' }] }, { n: 'Board', kids: [{ c: 'Cards vanish on board drag' }] }, { c: 'Settings page regroup' }, { c: 'Unify empty states' }] },
    { n: 'Releases', kids: [{ c: 'Release ' + REL }, { c: 'Import guide' }] },
    { n: 'Team', kids: [{ c: 'Onboarding checklist' }, { c: 'Friday demo' }, { c: 'Next quarter goals' }] },
    { n: 'Ops', kids: [{ c: 'Backup policy' }] }
  ];
  var PAGES = [['Sessions', 'grid'], ['Boards', 'kanban'], ['Calendar', 'cal'], ['Accounts', 'bank'], ['Files', 'folder'], ['Agents and machines', 'bot']];
  var BLOCKS = [
    { id: 'boards', label: 'My boards', icon: 'kanban', rows: [['Product board'], [REL + ' release'], ['Design backlog'], ['Personal']] },
    { id: 'cards', label: 'Recently opened', icon: 'doc', rows: [[EXPORT], ['Settings page regroup'], ['Release ' + REL], ['Onboarding checklist'], ['Friday demo']] },
    { id: 'accounts', label: 'Accounts', icon: 'bank', rows: [['Everyday', 'USD'], ['Savings', 'USD'], ['Travel fund', 'EUR']] },
    { id: 'budget', label: 'Budget this month', icon: 'pig', action: 'Add expense', rows: [['Dining', '62%'], ['Transport', '35%'], ['Subscriptions', '104%', true]] },
    { id: 'files', label: 'Recent files', icon: 'file', rows: [['export-regression-report.pdf', 'pdf'], ['settings-wireframe.png', 'png'], ['quote-v3.xlsx', 'xlsx'], ['weekly-update-' + MONTHS[now.getMonth()].toLowerCase() + '-week' + week + '.md', 'md']] },
    { id: 'all', label: 'More pages', groups: [['Tasks', ['Sessions', 'Projects', 'Saved queries', 'Timeline', 'Tags']], ['Finance', ['Transactions', 'Possessions', 'Recurring expenses', 'Budgets']], ['Resources', ['Photos', 'Trash']], ['Automation', ['Scheduled jobs', 'Queued jobs']]] }
  ];
  return {
    MEMBERS: MEMBERS, ROWS: ROWS, STREAMS: STREAMS, CARDS: CARDS, TREE: TREE, PAGES: PAGES, BLOCKS: BLOCKS,
    MACHINES: [['Your Mac', 'on', 'daemon'], ['Office Mac mini', 'on', 'daemon'], ['Old laptop', 'off', 'offline']],
    SEARCH_RESULTS: [EXPORT, 'Settings page regroup', 'quote-v3.xlsx'],
    TREE_PINS: ['Release ' + REL, 'Settings page regroup'],
    NEW_TAB_PAGES: ['Folders', 'Calendar', 'Search', 'Accounts'],
    SESSION_TABS: ['export:dev', 'empty:arch', 'settings:arch'], PAGE_AGENTS: 'Agents and machines', PAGE_SESSIONS: 'Sessions', SERVER: S.where.server,
    ALFRED_CARD: 'Alfred · Ledger', SUGGEST_CARD: 'Export regression cases',
    LINKS: [
      { from: 'alfred', to: 'dev', card: EXPORT, conv: 'export', fromKey: 'alfred:alfred', toKey: 'export:dev', excerpt: '@dev the export button is hidden on small screens; once fixed, hand it to tester for regression', at: Date.now() - 12 * 60000 },
      { from: 'dev', to: 'tester', card: EXPORT, conv: 'export', fromKey: 'export:dev', toKey: 'export:tester', excerpt: '@tester run the export regression, at both 360 and 320 wide', at: Date.now() - 6 * 60000 }
    ],
    BRANCHES: { 'B-dev': 'fix/import-line-200' }
  };
}
return { lang: 'en', T: T, S: S, data: data };
})();
