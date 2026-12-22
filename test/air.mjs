// Air v1 and original Hub contract tests. All requests are captured in memory.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../dist/main.js', import.meta.url), 'utf8');
const calls = [], notices = [];
const routes = new Map();
const missing = { status: 404, json: { error: 'api route not found' } };
const answer = (path, json) => routes.set(path, () => ({ json }));
const requestUrl = async opts => {
  const url = new URL(opts.url);
  const key = opts.method + ' ' + url.pathname;
  const call = { key, url, headers: opts.headers, body: opts.body && JSON.parse(opts.body) };
  calls.push(call);
  return { status: 200, ...(await routes.get(key)?.(call) || missing) };
};
const host = {
  Plugin: class {}, ItemView: class {}, PluginSettingTab: class {}, Modal: class {}, requestUrl,
  Notice: class { constructor(text) { notices.push(text); } },
};
const box = { module: {}, require: () => host, console, URL, TextEncoder, crypto, setTimeout, clearTimeout, clearInterval };
vm.runInNewContext(source + '\nmodule.exports.t = {CatCafeClient, CAFE_SCAN_PORTS, hitParagraph, messageCitation, ProvenanceLensView, CafeMemoryModal, SpecParser, cafeEvidence, collectStarPassages, citedMessage};', box);
const { CatCafeClient, CAFE_SCAN_PORTS, hitParagraph, messageCitation, ProvenanceLensView, CafeMemoryModal, SpecParser, cafeEvidence, collectStarPassages, citedMessage } = box.module.exports.t;
const plain = value => JSON.parse(JSON.stringify(value));
const address = 'http://localhost:3030';
const topic = { id: 't1', title: 'Book', projects: [{ path: '/other' }, { path: '/vault' }], activeAgentIds: ['a'] };
const agents = [
  { id: 'a', name: 'custom', displayName: '宪宪', available: true, avatar: '/cats/1.png' },
  { id: 'b', name: 'offline', available: true, runtimeUnavailable: true },
  { id: 'c', name: 'disabled', available: false },
];
const air = '/api/v1', t = air + '/topics/t1';
const route = (path, json) => answer('GET ' + air + path, json);
const client = new CatCafeClient(address + '/api/v1/');
assert.ok(CAFE_SCAN_PORTS.includes(3030));
assert.equal(client.baseUrl, address);
route('/health', { status: 'ok', adapters: ['mock'] });
route('/agents', { agents });
route('/topics', { topics: [topic, { id: 'lobby', projects: [] }, { id: 'elsewhere', projects: [{ path: '/vault2' }] }] });
assert.equal(await client.connect('/vault'), true);
assert.deepEqual(calls.map(c => c.key), ['GET /api/v1/health', 'GET /api/v1/agents', 'GET /api/v1/topics']);
assert.equal(client.cats.length, 1);
assert.equal(client.cats[0].mention, '@custom');
assert.equal(client.getAvatarUrl(client.cats[0]), address + '/cats/1.png');
assert.deepEqual(plain(client.threads.map(t => t.id)), ['t1']);
assert.equal(client.threadUrl('t1'), address + '/?topic=t1');
assert.equal((await client.fetchThreads('')).length, 0);
assert.deepEqual(plain(await client.fetchProjectActiveExecutions('t1')), [{ threadId: 't1', catId: 'a', kind: 'live_invocation' }]);
assert.ok(calls.every(c => !c.url.href.includes('vault') && !c.body && !c.headers['X-Cat-Cafe-User']));
assert.equal(await CatCafeClient.isCafe('http://localhost:4321'), true); // old /api/health returned 404
assert.equal(await CatCafeClient.isCafe(address), true);
route('/agents', {});
assert.equal(await CatCafeClient.isCafe(address), false);
assert.equal(await client.connect('/vault'), false);
assert.match(client.lastError, /成员/);
route('/agents', { agents });
assert.equal(await client.connect('/vault'), true);
console.log('PASS Air discovery, non-default port, invalid roster, member mentions and multi-project vault scope');

answer('POST /api/v1/topics', topic);
const created = await client.createThread({ temporaryTitle: 'Book', projectPath: '/vault', idempotencyKey: 'legacy-only' });
assert.equal(created.id, 't1');
assert.deepEqual(calls.at(-1).body, { title: 'Book', projectPaths: ['/vault'] });
const post = 'POST ' + t + '/messages', preview = 'POST ' + t + '/routing/preview';
const sends = () => calls.filter(c => c.key === post);
routes.set(preview, ({ body }) => ({ json: { targetAgentIds: body.content.includes('@extra') ? ['a', 'extra'] : ['a'] } }));
answer(post, { message: { id: 'u' }, routing: { targetAgentIds: ['a'] } });
const input = { threadId: 't1', content: 'quote\n@custom', words: '@custom', quotesCafe: true, key: 'legacy-only' };
await assert.rejects(client.postMessage({ ...input, threadId: null }), /话题/);
await assert.rejects(client.postMessage({ ...input, content: '@extra\n@custom' }), /收件人/);
assert.equal(sends().length, 0);
const sent = await client.postMessage(input);
assert.equal(sends().length, 1);
assert.deepEqual(sends()[0].body, { content: input.content });
assert.equal(sent.resp.userMessageId, 'u');
assert.deepEqual(plain(client.pendingReplyCats('t1')), ['a']);
routes.set(post, () => ({ status: 400, json: { messageSaved: true, messageId: 'saved', error: 'dispatch' } }));
assert.equal((await client.postMessage(input)).resp.userMessageId, 'saved');
assert.match(notices.at(-1), /已存入/);
assert.equal(sends().length, 2);
routes.set(post, () => { throw Error('lost'); });
await assert.rejects(client.postMessage(input), /核对话题/);
assert.equal(sends().length, 3);
const replaced = new CatCafeClient(address);
await replaced.connect('/vault');
routes.set(preview, () => { replaced.destroy(); return { json: { targetAgentIds: ['a'] } }; });
await assert.rejects(replaced.postMessage(input), /连接已切换/);
assert.equal(sends().length, 3);
console.log('PASS Air topic creation, quote routing, no lobby, no retry on saved or uncertain writes, stale client');

const user = { topicId: 't1', id: 'u', channel: 'public', seq: 1, senderType: 'user', content: 'first\n\nsecond', createdAt: '2026-12-01T09:00:00Z' };
const reply = { ...user, id: 'r', seq: 2, senderType: 'agent', agentId: 'a', triggerMessageId: 'u', status: 'streaming', content: 'answer', thinking: 'secret' };
const dm = { ...reply, id: 'dm', seq: 3, content: 'secret', channel: 'dm' };
route('/topics/t1/messages', { messages: [user, reply, dm, { ...reply, topicId: 'other' }] });
const history = await client.fetchMessages('t1');
assert.equal(calls.at(-1).url.searchParams.get('compact'), '1');
assert.equal(history.length, 2);
assert.equal(history[0].type, 'user');
assert.equal(history[1].lifecycle.status, 'processing');
assert.ok(!JSON.stringify(history).includes('secret'));
client.observeReplyMessages('t1', history);
assert.equal(client.pendingReplyCats('t1').length, 0);
reply.status = 'complete';
assert.equal((await client.fetchMessages('t1'))[1].lifecycle.status, 'completed');
route('/topics/t1/queue', { topicId: 't1', activeAgentIds: ['a'], items: [{ pendingTargets: ['b'] }] });
const activity = await client.readReplyActivity('t1');
assert.equal(activity.activeInvocations[0].catId, 'a');
assert.equal(activity.queue[0].targetCats[0], 'b');
answer('POST ' + t + '/cancel', { canceled: true });
const count = calls.length;
await assert.rejects(client.stopCatReply('t1', ''), /成员/);
await assert.rejects(client.stopCatReply('t1', '  '), /成员/);
assert.equal(calls.length, count);
await client.stopCatReply('t1', 'a');
assert.deepEqual(calls.at(-1).body, { agentId: 'a' });
await client.stopThreadReplies('t1');
assert.deepEqual(calls.at(-1).body, { agentId: '' });
console.log('PASS Air public messages, streaming, reply provenance, queue and scoped cancellation');

route('/search', { messages: [
  { ...user, messageId: 'u', snippet: 'first second' }, { ...dm, messageId: 'dm', snippet: 'secret' },
] });
const hits = await client.searchMessages('second');
assert.equal(calls.at(-1).url.searchParams.get('channel'), 'public');
assert.equal(hits.results.length, 1);
const hit = hits.results[0];
const original = await client.readSource({ ...hit, version: hit.contentRevision }, 2);
assert.equal(original.following.length, 1);
assert.equal(calls.at(-1).url.searchParams.get('beforeSeq'), '4');
const part = hitParagraph(original.message.content, hit);
assert.equal(part.text, 'second');
const citation = messageCitation(client, 'Book', original.message, part.text);
const key = { threadId: 't1', messageId: 'u', version: citation.version };
assert.equal((await client.readSource(key)).updated, false);
user.content = 'changed';
assert.equal((await client.readSource(key)).updated, true);
assert.equal(hitParagraph(user.content, hit).text, '');
await assert.rejects(client.readSource({ ...key, messageId: 'dm' }), e => e.memory === 'gone');
const before = calls.length;
await assert.rejects(client.listMatters(), e => e.memory === 'unsupported');
await assert.rejects(client.readMatter('x'), e => e.memory === 'unsupported');
assert.equal(calls.length, before);
assert.ok(!calls.some(c => c.key.includes('/api/session')));
console.log('PASS Air public-only search, unmodified text, content revision checks and unsupported Hub pages');

route('/search', { messages: [{ ...user, messageId: 'u', snippet: '先说山茶花…' }] });
const multiHit = (await client.searchMessages('红梅 山茶花')).results[0];
assert.equal(hitParagraph('先说山茶花\n\n' + '后文'.repeat(80) + '红梅', multiHit).text, '先说山茶花');
assert.equal(hitParagraph('先说银杏', multiHit).text, '');
const modal = Object.create(CafeMemoryModal.prototype);
modal._client = client;
modal.plugin = { cafeClient: client };
modal._listing = modal._reading = 0;
modal._input = { value: '  ', focus() {} };
modal._list = { empty() {} };
modal._status = { setText(value) { this.text = value; } };
modal._go = { disabled: true };
const beforeBlank = calls.length;
await modal._search();
assert.match(modal._status.text, /输入关键词/);
assert.equal(modal._go.disabled, false);
assert.equal(calls.length, beforeBlank);
console.log('PASS Air multi-word public searches quote the term visible in the snippet, blank searches prompt locally');

const memPath = 'GET /api/v1/memory/items';
assert.equal(calls.filter(c => c.key === memPath).length, 0);
await assert.rejects(client.air.memoryItems('agent'), /范围/);
await assert.rejects(client.air.memoryItems('project'), /主项目/);  // /vault is a secondary project
assert.equal(calls.length, beforeBlank);
route('/topics', { topics: [topic, { id: 'vault-topic', projects: [{ path: '/vault' }] }] });
await client.connect('/vault');
const globalItem = { id: 'g-1', scope: 'global', kind: 'fact', text: '全局山茶花', updatedAt: '2026-12-10T00:11:22Z' };
const projectItem = { ...globalItem, id: 'p-1', scope: 'project', projectId: '/vault', text: '本库雪松' };
const privateItem = { ...globalItem, id: 'a-1', scope: 'agent', agentId: 'a', text: 'private' };
const otherItem = { ...projectItem, id: 'p-2', projectId: '/vault2', text: 'elsewhere' };
const all = [globalItem, projectItem, privateItem, otherItem, { ...globalItem, id: 'bad#id' }, null];
route('/memory/items', { items: all });  // even a response that ignores scope is filtered
assert.deepEqual(plain((await client.air.memoryItems('global')).items), [globalItem]);
assert.equal(calls.at(-1).url.search, '?scope=global');
assert.deepEqual(plain(calls.at(-1).headers), {});
assert.deepEqual(plain((await client.air.memoryItems('project')).items), [projectItem]);
assert.equal(calls.at(-1).url.search, '?scope=project');
assert.equal(calls.at(-1).headers['X-Clowder-Topic-Id'], 'vault-topic');
assert.equal(calls.at(-1).headers['X-Clowder-CLI'], '1'); // keep server-side filtering if this topic vanishes
assert.ok(!calls.at(-1).url.href.includes('vault'));
const remote = new CatCafeClient('https://example.invalid');
await remote.connect('/vault');
const beforeRemote = calls.length;
await assert.rejects(remote.air.memoryItems('global'), /本机/);
assert.equal(calls.length, beforeRemote);
console.log('PASS Air memory reads are opt-in, local, scoped to global or the primary vault project and exclude private items');

const p = new box.module.exports();
p.cafeClient = client;
p.app = { workspace: { getLeavesOfType: () => [] } };
p.settings = { chatCitations: [], passageRequests: {} };
p.saveSettings = async () => {};
p._citationChecks = new Map();
modal.plugin = p;
assert.equal(await modal._citeMemory({ ...globalItem }), true);
assert.equal(await modal._citeMemory({ ...projectItem }), true);
const [globalQuote, projectQuote] = p.chatCitations;
assert.equal(globalQuote.ref, 'memory:global:g-1');
assert.equal(projectQuote.ref, 'memory:project:p-1');
assert.match(globalQuote.version, /^air-memory:[a-f0-9]{64}$/);
assert.ok(!globalQuote.label.includes(globalItem.text));
const content = citedMessage([], [globalQuote, projectQuote]);
assert.ok(content.includes('Air 记忆') && content.includes(globalItem.text) && content.includes(projectItem.text));
assert.ok(!content.includes('事情记忆'));
await p.rememberPassageRequest('q1', address, 't1', [], [globalQuote, projectQuote]);
await p.bindRevisionMessage('q1', 'u');
const evidence = p.citationsForReply(address, history[1], 't1');
assert.equal(evidence.length, 2);
assert.ok(!JSON.stringify(evidence).includes(globalItem.text));
const note = SpecParser.parse({ atlas_evidence: evidence });
assert.deepEqual(plain(cafeEvidence(note)), plain(evidence));
assert.equal(cafeEvidence(SpecParser.parse({ atlas_evidence: globalQuote })).length, 1);
assert.deepEqual(plain(cafeEvidence({ atlas_evidence: [null, { type: 'memory', ref: 'memory:agent:a-1' }] })), []);
assert.equal(SpecParser.parse({ title: 'ordinary' }), null);
const portals = collectStarPassages({ file: { path: 'n.md' }, note, client });
assert.equal(portals.length, 2);
assert.ok(portals.every(s => s.actionable && s.sublabel === 'Air 记忆' && !s.threadId && s.key));
assert.equal((await p.citationStanding(evidence[0])).state, 'ok');
console.log('PASS mixed Air memory provenance survives a reply, evidence-only frontmatter and star portals without retaining quoted words');

const beforeChecks = calls.length;
assert.equal(await p.citationProblem(client, [globalQuote, projectQuote, globalQuote]), null);
assert.equal(calls.length - beforeChecks, 2);
assert.equal((await p.checkCitation({ ...globalQuote, text: 'changed locally' })).state, 'updated');
const listed = { ...globalItem };
globalItem.text = '改过的山茶花'; // same timestamp
await assert.rejects(modal._citeMemory(listed), /已更新/);
assert.equal(p.chatCitations.length, 2);
assert.match(await p.citationProblem(client, [globalQuote]), /改动/);
assert.equal((await p.checkCitation({ ...globalQuote, cafe: 'http://localhost:1234' })).state, 'elsewhere');
route('/memory/items', { items: [] });
assert.equal((await p.checkCitation(globalQuote)).state, 'gone');
route('/memory/items', { items: Array(50).fill(otherItem) });
assert.equal((await p.checkCitation(projectQuote)).state, 'unknown');
route('/memory/items', { items: Array(500).fill(privateItem) });
assert.match(await p.citationProblem(client, [globalQuote]), /无法核对/);
route('/memory/items', {});
assert.equal((await p.checkCitation(globalQuote)).state, 'unknown');
assert.ok(!calls.some(c => c.key.includes('/memory/') && c.key !== memPath));
console.log('PASS memory verification is fresh per send and blocks edited, missing, unverified or out-of-window quotes');

routes.clear();
answer('GET /api/health', { status: 'ok' });
answer('GET /api/cats', { cats: [] });
answer('GET /api/threads', { threads: [] });
answer('GET /api/messages', { messages: [{ id: 'hub' }] });
const hub = new CatCafeClient('http://localhost:3004');
assert.ok(await hub.connect('/vault'));
assert.equal((await hub.fetchMessages('t1'))[0].id, 'hub');
assert.equal(hub.threadUrl('t1'), 'http://localhost:3003/thread/t1');
assert.equal(await CatCafeClient.isCafe(address), true); // Hub can listen on 3030, too
console.log('PASS original Hub remains available, including on port 3030');

// Notes with old Cafe references must render while the connection is switched off.
const element = () => ({ createDiv: element, createEl: element, dataset: {} });
const buttons = [];
const lens = {
  plugin: { cafeClient: null, isCafeConnected: false, citationStanding: async () => ({ state: 'offline' }) },
  _button(parent, label) {
    const button = { label };
    buttons.push(button);
    return button;
  },
};
ProvenanceLensView.prototype._renderCitations.call(lens, element(), {}, {
  atlas_evidence: [{ type: 'message', ref: 't1#u', cafe: address, version: citation.version }],
}, 1);
assert.equal(buttons.find(b => b.label.includes('打开')).disabled, true);
console.log('PASS offline Lens renders saved citations and disables the server link');

// Both servers running, with the Hub address saved. The explicit Air button must never select a Hub.
const plugin = new box.module.exports();
plugin.settings = { catCafeAddress: 'http://localhost:3004', catCafeEnabled: true };
plugin.cafeScanPorts = [3030, 3004];
assert.equal(await plugin.findCafe(), 'http://localhost:3004');
assert.equal((await plugin.oneClickConnect(true)).status, 'not-found');
assert.equal(plugin.settings.catCafeAddress, 'http://localhost:3004');
route('/health', { status: 'ok', adapters: ['mock'] });
route('/agents', { agents });
route('/topics', { topics: [] });
plugin.saveSettings = async () => {};
plugin._initCafeConnection = async () => {
  plugin.cafeClient = new CatCafeClient(plugin.settings.catCafeAddress);
  await plugin.cafeClient.connect('/vault');
};
assert.equal((await plugin.oneClickConnect(true)).status, 'connected');
assert.ok(plugin.cafeClient.air);
assert.equal(plugin.settings.catCafeAddress, address);
console.log('PASS explicit Air switch bypasses a live saved Hub and preserves it if Air is missing');
