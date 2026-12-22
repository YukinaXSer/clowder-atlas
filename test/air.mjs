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
vm.runInNewContext(source + '\nmodule.exports.t = {CatCafeClient, CAFE_SCAN_PORTS, hitParagraph, messageCitation, ProvenanceLensView};', box);
const { CatCafeClient, CAFE_SCAN_PORTS, hitParagraph, messageCitation, ProvenanceLensView } = box.module.exports.t;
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
