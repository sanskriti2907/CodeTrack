import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { openStore } from '../server/store.js';
import { createApp } from '../server/app.js';
import { importFile, importQuestions, catalogue } from '../server/catalogue.js';
import { DAY } from '../server/learning.js';
import { removeAccount } from '../server/remove-account.js';
import seed from '../data/questions.json' with { type: 'json' };

async function suite(t, options) {
  const store = await openStore(options);
  let now = Date.now();
  const app = createApp(store, () => now);
  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  t.after(async () => {
    await new Promise((r) => server.close(r));
    await store.close();
  });
  const url = 'http://127.0.0.1:' + server.address().port + '/api/';
  async function request(path, method = 'GET', body, cookie, expected = 200, headers = {}) {
    const res = await fetch(url + path, {
      method,
      headers: {
        ...(cookie ? { Cookie: cookie } : {}),
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...headers,
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await res.json();
    assert.equal(res.status, expected, method + ' ' + path + ': ' + JSON.stringify(data));
    return { data, token: res.headers.get('set-cookie') };
  }
  const account = async (name) => {
    const result = await request(
      'register',
      'POST',
      {
        name,
        email: name + '@test.invalid',
        password: 'local-test-password',
        zone: 'Asia/Kolkata',
      },
      null,
      201,
    );
    assert.match(result.token, /HttpOnly/);
    assert.match(result.token, /SameSite=Strict/);
    assert.deepEqual(Object.keys(result.data).sort(), ['email', 'goal', 'name', 'zone']);
    return result.token.split(';')[0];
  };
  await importFile(store);
  await importFile(store);
  assert.equal((await catalogue(store)).questions.length, seed.length);
  await assert.rejects(importQuestions(store, [seed[0], seed[0]]), /duplicate/i);
  await assert.rejects(importQuestions(store, [{ ...seed[0], id: 'duplicate-url' }]), /duplicate/i);
  await assert.rejects(importQuestions(store, [{ ...seed[0], url: 'bad' }]), /URL/);
  await assert.rejects(importQuestions(store, [{ ...seed[0], topics: [] }]), /tags/);
  assert.equal((await catalogue(store)).questions.length, seed.length);
  const [alice, bob] = await Promise.all([account('alice'), account('bob')]);
  const A = async (path, method, body, status) =>
    (await request(path, method, body, alice, status)).data;
  const B = async (path, method, body, status) =>
    (await request(path, method, body, bob, status)).data;
  const q = seed[0].id;
  assert.equal(
    (await A('questions?topic=Arrays&collection=10')).total,
    Math.min(10, seed.filter((q) => q.topics.includes('Arrays')).length),
  );
  assert.equal((await A('questions?pattern=Frequency+counting')).items[0].topics.length, 3);
  await request('settings', 'PUT', { unit: 'attempts', target: 2, zone: 'UTC' }, alice, 403, {
    Origin: 'https://other.invalid',
  });
  await B('settings', 'PUT', { unit: 'minutes', target: 10, zone: 'Bogus/Zone' }, 400);
  const create = { id: randomUUID(), qid: q, revision: false, mode: 'timer' };
  let a = await A('attempts', 'POST', create, 201);
  assert.equal((await A('attempts', 'POST', create))._id, a._id);
  await B('attempts/' + a._id, 'GET', null, 404);
  await B('attempts/' + a._id, 'POST', { action: 'pause', version: a.version }, 404);
  const update = async (action, fields = {}) =>
    (a = await A('attempts/' + a._id, 'POST', { action, version: a.version, ...fields }));
  await A('attempts/' + a._id, 'POST', { action: 'pause', version: a.version }, 409);
  now += 8000;
  await update('pause');
  assert.equal(a.elapsed, 5000);
  now += 900000;
  assert.equal((await A('attempts/' + a._id)).elapsed, 5000);
  await update('resume');
  now += 2000;
  await update('pause');
  now += 60000;
  await update('resume');
  now += 1000;
  await update('finish', { outcome: 'Solved', help: 'Editorial' });
  assert.equal(a.elapsed, 8000);
  await update('finish');
  assert.equal((await A('history')).total, 1);
  const first = a._id;
  const fields = ['observe', 'choose', 'because', 'mistake', 'recall'];
  let note = await A('notes/' + q, 'PUT', { fields, tags: 'insight', version: 0 });
  note = await A('notes/' + q, 'PUT', {
    fields: [...fields.slice(0, 4), 'new recall'],
    tags: 'insight',
    version: note.version,
  });
  assert.deepEqual(note.history[0].fields, fields);
  await A('notes/' + q, 'PUT', { fields, tags: '', version: 0 }, 409);
  assert.equal((await B('notes/' + q)).version, 0);
  await B('notes/' + q, 'PUT', { fields: fields.map(() => 'bob'), version: 0 });
  assert.equal((await A('notes/' + q)).fields[4], 'new recall');
  const rb = await B('attempts', 'POST', { ...create, id: randomUUID(), mode: 'untimed' }, 201);
  await B('attempts/' + rb._id, 'POST', {
    action: 'finish',
    version: 1,
    outcome: 'Not solved',
    help: 'None',
  });
  assert.equal((await B('history')).total, 1);
  now += DAY + 1;
  let summary = await A('summary');
  assert.equal(summary.due.length, 1);
  assert.equal(summary.topics.find((t) => t.name === 'Arrays').independent, 0);
  await A('reviews/' + q, 'POST', { action: 'postpone' });
  assert.equal((await A('summary')).due.length, 0);
  now += 2 * DAY + 1;
  await A('reviews/' + q, 'POST', { action: 'skip' });
  now += DAY + 1;
  a = await A(
    'attempts',
    'POST',
    { ...create, id: randomUUID(), revision: true, mode: 'manual' },
    201,
  );
  await update('finish', { minutes: 12, outcome: 'Solved', help: 'Small hint' });
  assert.equal(a.elapsed, 720000);
  assert.equal(a.delayed, true);
  assert.equal((await A('history')).total, 2);
  await update('correct', { outcome: 'Solved', help: 'None' });
  assert.equal(a.audit[0].help, 'Small hint');
  await A('settings', 'PUT', { unit: 'minutes', target: 18, zone: 'Asia/Kolkata' });
  summary = await A('summary');
  assert.equal(summary.goalDone, 12);
  assert.equal(summary.streak, 1);
  await importQuestions(store, [{ ...seed[0], active: false }]);
  assert.equal((await A('questions?search=Two+Sum')).total, 0);
  assert.equal((await A('attempts/' + first)).help, 'Editorial');
  assert.equal((await A('questions/' + q)).active, false);
  for (let i = 0; i < 22; i++)
    await store.insert('attempts', { ...a, _id: randomUUID(), at: now + i + 1 });
  assert.equal((await A('history?page=2')).items.length, 4);
  assert.equal((await B('history?page=2')).items.length, 0);
  // Synthetic fixtures exercise collection boundaries and pagination without entering the shipped catalogue.
  const fixtures = Array.from({ length: 110 }, (_, i) => ({
    ...seed[0],
    id: 'fixture-' + i,
    external: 'fixture-' + i,
    url: 'https://example.invalid/' + i + '/',
    topics: ['Fixture'],
    rank: i + 1,
  }));
  await importQuestions(store, fixtures);
  for (const [collection, total] of [
    ['10', 10],
    ['30', 30],
    ['100', 100],
    ['All', 110],
  ]) {
    const page = await A('questions?topic=Fixture&collection=' + collection);
    assert.equal(page.total, total);
    assert.equal(page.items[0].id, 'fixture-0');
  }
  assert.equal((await A('questions?topic=Fixture&page=2')).items[0].id, 'fixture-20');
  await A('logout', 'POST', {});
  await A('me', 'GET', null, 401);
  await A('history', 'GET', null, 401);
  await request(
    'login',
    'POST',
    { email: 'alice@test.invalid', password: 'wrong-password' },
    null,
    401,
  );
  const login = await request('login', 'POST', {
    email: 'alice@test.invalid',
    password: 'local-test-password',
  });
  assert.equal(login.data.goal.target, 18);
  for (let i = 0; i < 30; i++) {
    const res = await fetch(url + 'login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{}',
    });
    if (i === 29) assert.equal(res.status, 429);
  }
  await assert.rejects(removeAccount(store, 'alice@test.invalid', 'different'), /confirm/);
  assert.equal(await removeAccount(store, 'alice@test.invalid', 'alice@test.invalid'), true);
  assert.equal(await removeAccount(store, 'alice@test.invalid', 'alice@test.invalid'), false);
  for (const kind of ['attempts', 'notes', 'reviews', 'sessions'])
    assert.deepEqual(await store.list(kind, a.owner), []);
  await request('me', 'GET', null, login.token.split(';')[0], 401);
  assert.equal((await B('history')).total, 1);
}
test('SQLite HTTP learning loop, imports, ownership, timer, review and corrections', async (t) =>
  suite(t, { file: ':memory:', mongo: null }));
test('persistent SQLite database survives close and reopen', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'codetrack-test-'));
  const file = join(dir, 'test.sqlite');
  try {
    let store = await openStore({ file, mongo: null });
    await importFile(store);
    await store.close();
    store = await openStore({ file, mongo: null });
    try {
      assert.equal((await catalogue(store)).questions.length, seed.length);
    } finally {
      await store.close();
    }
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
test(
  'MongoDB HTTP learning loop (isolated temporary database)',
  { skip: !process.env.TEST_MONGODB_URI },
  async (t) => {
    const { MongoClient } = await import('mongodb');
    const uri = new URL(process.env.TEST_MONGODB_URI);
    uri.pathname = '/codetrack_test_' + randomUUID().replaceAll('-', '');
    const client = new MongoClient(uri.href);
    try {
      await suite(t, { mongo: uri.href, file: null });
    } finally {
      try {
        await client.connect();
        await client.db().dropDatabase();
      } finally {
        await client.close();
      }
    }
  },
);
