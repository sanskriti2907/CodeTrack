import assert from 'node:assert/strict';

const site = new URL(process.argv[2]);
assert.ok(site.protocol === 'https:' || site.hostname === '127.0.0.1', 'Use an HTTPS deployment');
assert.ok(!site.username && !site.password, 'Supply the site URL without credentials');

async function check(path, status, type) {
  const response = await fetch(new URL(path, site.origin), {
    redirect: 'error',
    signal: AbortSignal.timeout(30000),
  });
  assert.equal(response.status, status, path);
  assert.match(response.headers.get('content-type') || '', type, path);
  if (path.startsWith('/api/')) assert.match(response.headers.get('cache-control') || '', /no-store/);
  console.log(status, path);
  return response;
}

const page = await check('/', 200, /text\/html/);
assert.match(await page.text(), /<title>CodeTrack/);
assert.match(page.headers.get('content-security-policy') || '', /frame-ancestors 'none'/);
await check('/app.js', 200, /javascript/);
await check('/app.css', 200, /text\/css/);
assert.equal((await (await check('/api/health', 200, /json/)).json()).status, 'ready');
await check('/api/me', 401, /json/);
await check('/api/summary', 401, /json/);
