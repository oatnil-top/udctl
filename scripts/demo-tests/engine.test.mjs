// pickScript, the script table and expand() of the homepage demo (design note 4423e209 5.3, 5.7; card a2f9b03c).
// Run: npm run test:demo
import test from 'node:test';
import assert from 'node:assert/strict';
import { engine, loadLang } from './load.mjs';

const { pickScript, expand, schedule, responder, termEcho, SCRIPTS, AGENTS, ROW_GO } = engine;
const LANGS = { zh: loadLang('zh'), en: loadLang('en') };
const alfred = { kind: 'alfred' };
const pick = (text, used = [], ctx = alfred) => pickScript('zh', ctx, text, used);

test('Alfred: each category, Chinese and English keywords alike', () => {
  const cases = [
    ['A', ['提醒我周五前把报价单发出去', '别忘了交周报', '加个待办', 'Remind me to send the quote by Friday', 'todo: call Leo', '记一下 Leo 的电话']],
    ['B', ['导入第 200 行开始报错，找人看看', '登录页挂了', '这个 bug 修一下', 'Import fails from row 200, get someone on it', 'the build is broken', 'app crashed', 'please fix the error']],
    ['C', ['现在都有谁在干活？', '导出那件事进度如何', '怎么样了', 'Who is working on what right now?', 'any progress?', 'status please']],
    ['D', ['午饭花了 45', '打车 30 元', '买了个键盘 300 块', 'spent $12 on lunch', 'paid the hosting bill', 'expense: 80']],
    ['E', ['你好', 'hi', 'Hello there', 'help', '你能做什么', 'what can you do', 'ok', '嗯']],
    ['F1', ['今天天气不错啊', 'The weather is nice today']],
  ];
  for (const [want, texts] of cases) for (const t of texts) assert.equal(pick(t), want, `"${t}" should be ${want}`);
});

test('word boundaries: a keyword inside another word does not count', () => {
  assert.equal(pick('this prefix thing is weird'), 'F1'); // not "hi", not "fix"
  assert.equal(pick('notebook shopping list'), 'F1');      // not "note"
});

test('the order of the checks: a reminder beats an error word, an amount beats a bare 记', () => {
  assert.equal(pick('提醒我明天修 bug'), 'A');
  assert.equal(pick('记一笔，咖啡 28 元'), 'D');
  assert.equal(pick('导入第 200 行报错'), 'B'); // a number without a currency is not an expense
});

test('the six sentences of acceptance 1 give six different scripts, A to F, in both languages', () => {
  for (const seq of [
    ['提醒我周五前交报价单', '导入一直报错', '现在进度怎么样了', '午饭花了 45 元', '你好', '今天天气不错啊'],
    ['Remind me to call Leo', 'The import throws an error', 'Any progress on export?', 'I spent $45 on lunch', 'hello', 'The weather is nice today'],
  ]) {
    const used = [];
    for (const t of seq) used.push(pickScript('en', alfred, t, used));
    assert.deepEqual(used, ['A', 'B', 'C', 'D', 'E', 'F1']);
  }
});

test('the same script is never used twice in a row in one conversation', () => {
  assert.equal(pick('提醒我交周报', ['A']), 'F1');                 // a repeat falls through to the catch-all
  assert.equal(pick('提醒我交周报', ['A', 'B']), 'A');             // not in a row: fine
  assert.deepEqual(['今天天气不错', '晚上吃什么好呢', '周末去爬山吧', '这首歌真好听'].reduce((u, t) => u.concat(pick(t, u)), []), ['F1', 'F2', 'F3', 'F1']); // catch-all rotates
  assert.equal(pick('今天天气不错', ['F1', 'A']), 'F2');                   // rotation counts from the last catch-all used
  for (const a of AGENTS) {
    const ctx = { kind: 'agent', agent: a };
    const used = [];
    for (let i = 0; i < 4; i++) used.push(pickScript('zh', ctx, '随便说一句', used));
    assert.deepEqual(used, [`${a}-1`, `${a}-2`, `${a}-1`, `${a}-2`], a);
  }
  let used = [];
  for (let i = 0; i < 30; i++) { used.push(pick(['提醒', 'bug', '进度', '花了 5 元', 'hi', '嗯哼哼哼哼'][i % 6], used)); }
  used.forEach((s, i) => { if (i) assert.notEqual(s, used[i - 1], `repeat at ${i}: ${used.join(',')}`); });
});

test('the other branches: options, teammates, agents the visitor created, unknown agents', () => {
  assert.equal(pick('先放在开关后面', [], { kind: 'agent', agent: 'dev', choice: 'export-flag' }), 'export-flag');
  assert.equal(pick('你好', [], { kind: 'people' }), null);
  assert.equal(pick('你好', [], { kind: 'newAgent' }), 'new-hello');
  assert.equal(pick('你负责发布', ['new-hello'], { kind: 'newAgent' }), 'F1');
  assert.equal(pick('hi', [], { kind: 'agent', agent: 'someone-else' }), 'F1');
});

test('responder: the agent that asked answers, then the first agent here; only-you goes to Alfred; teammates only: nobody', () => {
  const M = { me: { kind: 'user' }, alfred: { kind: 'agent' }, dev: { kind: 'agent' }, tester: { kind: 'agent' }, mia: { kind: 'user' } };
  assert.equal(responder({ parts: ['me', 'dev', 'tester'], needBy: 'tester' }, M, 'me'), 'tester');
  assert.equal(responder({ parts: ['me', 'mia', 'dev'] }, M, 'me'), 'dev');
  assert.equal(responder({ parts: ['me'] }, M, 'me'), 'alfred');
  assert.equal(responder({ parts: ['me', 'mia'], needBy: 'mia' }, M, 'me'), null);
});

test('every script has its words in both languages, and every option leads to a script that exists', () => {
  for (const [name, def] of Object.entries(SCRIPTS)) {
    for (const [lang, L] of Object.entries(LANGS)) {
      const w = L.S.scripts[name];
      assert.ok(w && w.reply, `${lang} ${name}: no reply`);
      // a terminal has lines; Alfred and the quote helper show no process, so their scripts carry none
      if (def.mode === 'term') assert.ok(w.process.length && w.process.every((p) => typeof p === 'string'), `${lang} ${name}: no terminal lines`);
      else assert.equal(w.process, undefined, `${lang} ${name}: a process nobody can see`);
      if (def.go) assert.equal((w.choices || []).length, def.go.length, `${lang} ${name}: options`);
      if (def.spawn) assert.ok(w.handoff, `${lang} ${name}: handoff line`);
    }
    (def.go || []).forEach((g) => assert.ok(SCRIPTS[g], `${name} leads to missing ${g}`));
    if (def.spawn) assert.ok(SCRIPTS[def.spawn.script]);
    assert.ok(def.ms >= 3500 && def.ms <= 9000, `${name}: ${def.ms} ms is outside 3500..9000 (5.2)`);
  }
  Object.values(ROW_GO).flat().forEach((g) => assert.ok(SCRIPTS[g], g));
  for (const L of Object.values(LANGS)) assert.deepEqual(Object.keys(L.S.scripts).sort(), Object.keys(SCRIPTS).sort());
});

test('expand: each script unfolds into pend, its process at the 5.2 rhythm, and one reply at its length', () => {
  for (const [lang, L] of Object.entries(LANGS)) for (const [name, def] of Object.entries(SCRIPTS)) {
    const steps = expand(name, { S: L.S, text: '提醒我周五前把报价单发出去，别忘了 Leo 那份', who: 'dev', name: 'dev' });
    const at = (t) => steps.filter((s) => s.type === t);
    assert.deepEqual(steps.map((s) => s.at), steps.map((s) => s.at).slice().sort((a, b) => a - b), `${name}: steps in time order`);
    assert.deepEqual(steps[0], { type: 'pend', who: 'dev', mode: def.mode, at: 0 });
    const proc = at('term');
    assert.equal(proc.length, (L.S.scripts[name].process || []).length);
    proc.forEach((s, i) => assert.equal(s.at, 600 + i * 800, `${lang} ${name} process ${i}`));
    assert.ok(proc.every((s) => s.at < def.ms), `${lang} ${name}: the process runs past the reply`);
    assert.equal(at('session.start').length, def.mode === 'turn' ? 0 : 1);
    assert.equal(at('session.end').length, def.mode === 'turn' ? 0 : 1);
    if (def.mode !== 'turn') assert.deepEqual([at('session.start')[0].at, at('session.start')[0].where], [600, L.S.where.mac]);
    const reply = at('reply');
    assert.equal(reply.length, 1);
    assert.equal(reply[0].at, def.ms);
    assert.equal(steps[steps.length - 1], reply[0], 'the reply is the last step');
    assert.equal(reply[0].script, name);
    assert.doesNotMatch(reply[0].text, /\{\w+\}/, `${lang} ${name}: unfilled placeholder`);
    assert.equal(!!reply[0].choices, !!def.go);
    if (def.go) assert.deepEqual(reply[0].choices.map((c) => c.go), def.go);
    assert.equal(at('card.create').length, def.card ? 1 : 0);
    assert.equal(at('spawn').length, def.spawn ? 1 : 0);
  }
});

test('every agent of yours answers in a terminal; only Alfred and Leo\'s quote helper answer without a session', () => {
  for (const a of AGENTS) for (const n of [1, 2]) assert.equal(SCRIPTS[`${a}-${n}`].mode, a === 'quote' ? 'turn' : 'term', `${a}-${n}`);
  assert.equal(SCRIPTS['new-hello'].mode, 'term');
  for (const n of ['A', 'B', 'C', 'D', 'E', 'F1', 'F2', 'F3', 'F2-dev', 'F2-keep']) assert.equal(SCRIPTS[n].mode, 'turn', n);
});

test('A names its card after the first 20 characters; D takes the first number', () => {
  const L = LANGS.zh;
  const a = expand('A', { S: L.S, text: '提醒我周五前把报价单发出去，别忘了 Leo 那份', who: 'alfred' });
  const card = a.find((s) => s.type === 'card.create');
  assert.equal(card.title, '提醒我周五前把报价单发出去，别忘了 Le');
  assert.equal(Array.from(card.title).length, 20);
  assert.match(a.at(-1).text, /\[\[card:提醒我周五前把报价单发出去，别忘了 Le\]\]/);
  const d = expand('D', { S: L.S, text: '午饭花了 45 元，下午咖啡 28', who: 'alfred' }).at(-1).text;
  assert.equal(d, '记了一笔 ¥45，归在本月预算「餐饮」下，这一项本月还剩 ¥875。');
  const de = expand('D', { S: LANGS.en.S, text: 'paid $20 for a Netflix subscription', who: 'alfred' }).at(-1).text;
  assert.equal(de, 'Recorded $20 under the Subscriptions budget; that line is $32 over this month.');
});

test('B hands off to dev: a new conversation of its own about 9 s after the send, waiting on the visitor with two options', () => {
  const L = LANGS.zh, text = '导入第 200 行开始报错，找人看看';
  const b = expand('B', { S: L.S, text, who: 'alfred' });
  const spawn = b.find((s) => s.type === 'spawn');
  assert.deepEqual([spawn.who, spawn.script, spawn.first], ['dev', 'B-dev', '@dev ' + text]);
  assert.ok(b.find((s) => s.type === 'card.create').at < spawn.at, 'the card exists before the conversation that links it');
  const dev = expand(spawn.script, { S: L.S, text, who: 'dev' });
  const ask = dev.at(-1);
  assert.equal(spawn.at + ask.at, 9000);
  assert.equal(ask.text, '能复现了，要先修这一处还是连同旁边那个一起？');
  assert.deepEqual(ask.choices.map((c) => [c.label, c.go, c.rec]), [['先修这一处', 'B-dev-one', true], ['连同旁边那个一起', 'B-dev-both', false]]);
});

test('E offers three options that lead to A, B and C', () => {
  const e = expand('E', { S: LANGS.en.S, text: 'hi', who: 'alfred' }).at(-1);
  assert.deepEqual(e.choices.map((c) => c.go), ['A', 'B', 'C']);
  // what each option says, once sent as a message, would also be picked as that script
  e.choices.forEach((c) => assert.equal(pick(c.label), c.go, c.label));
  expand('E', { S: LANGS.zh.S, text: 'hi', who: 'alfred' }).at(-1).choices.forEach((c) => assert.equal(pick(c.label), c.go, c.label));
});

test('"recommended" only where an agent asks with a lean (B-dev, arch-1); never on E or F2 (ruling 656da911 item 5)', () => {
  const S = LANGS.zh.S;
  const recs = (name) => expand(name, { S, text: 'x', who: 'dev', name: 'dev' }).filter((s) => s.type === 'reply')[0].choices.map((c) => c.rec);
  assert.deepEqual(recs('B-dev'), [true, false]);
  assert.deepEqual(recs('arch-1'), [true, false]);
  assert.deepEqual(recs('E'), [false, false, false]);
  assert.deepEqual(recs('F2'), [false, false]);
});

test('the three suggestions lead to A, B and C (5.4)', () => {
  for (const L of Object.values(LANGS)) assert.deepEqual(L.S.suggest.map((t) => pick(t)), ['A', 'B', 'C']);
});

test('typing into a terminal: the echo now, the fixed line after it', () => {
  for (const L of Object.values(LANGS)) assert.deepEqual(termEcho('ls', L.S), [{ at: 0, type: 'term.you', text: 'ls' }, { at: 600, type: 'term', line: L.S.termAck }]);
});

test('schedule runs steps in time and cancel() drops the rest: "stop" leaves no reply', () => {
  const pending = [];
  const timers = { setTimeout: (fn, ms) => { pending.push({ fn, ms }); return pending.length - 1; }, clearTimeout: (id) => { pending[id] = null; } };
  const ran = [];
  const steps = expand('C', { S: LANGS.zh.S, text: '进度', who: 'alfred' });
  const run = schedule(steps, (s) => ran.push(s.type), timers);
  pending.filter((p) => p && p.ms < 1500).forEach((p) => p.fn());
  run.cancel();
  pending.forEach((p) => p && p.fn());
  assert.ok(ran.includes('pend'));
  assert.ok(!ran.includes('reply'));
  assert.equal(run.done, false);
  const ran2 = [];
  const run2 = schedule(steps, (s) => ran2.push(s.type), { setTimeout: (fn) => { fn(); return 0; }, clearTimeout() {} });
  assert.equal(ran2.at(-1), 'reply');
  assert.equal(run2.done, true);
});
