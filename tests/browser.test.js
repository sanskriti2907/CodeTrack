import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import { openStore } from '../server/store.js';
import { importFile } from '../server/catalogue.js';
import { createApp } from '../server/app.js';
import { DAY } from '../server/learning.js';
import seed from '../data/questions.json' with { type: 'json' };

const browser = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].find((p) => p && existsSync(p));
async function until(fn, label) {
  for (let i = 0; i < 100; i++) {
    const value = await fn();
    if (value) return value;
    await delay(100);
  }
  throw new Error('Timed out waiting for ' + label);
}
test(
  'browser: account, dashboard, timed practice, notes, revision, keyboard and mobile layout',
  { skip: !browser, timeout: 90000 },
  async (t) => {
    const profile = await mkdtemp(join(tmpdir(), 'codetrack-chrome-'));
    const db = await openStore({ file: ':memory:', mongo: null });
    await importFile(db);
    let shift = 0;
    const app = createApp(db, () => Date.now() + shift);
    const server = await new Promise((resolve) => {
      const s = app.listen(0, '127.0.0.1', () => resolve(s));
    });
    const url = 'http://127.0.0.1:' + server.address().port + '/';
    const localFlags =
      process.env.CHROME_TEST_CONTAINER === '1' ? ['--in-process-gpu', '--no-sandbox'] : [];
    const proc = spawn(
      browser,
      [
        '--headless',
        '--disable-gpu',
        '--disable-background-networking',
        '--no-first-run',
        ...localFlags,
        '--remote-debugging-port=0',
        '--user-data-dir=' + profile,
        'about:blank',
      ],
      { windowsHide: true, stdio: 'ignore' },
    );
    let socket, browserSocket;
    t.after(async () => {
      socket?.close();
      if (browserSocket) {
        browserSocket.send(JSON.stringify({ id: 99999, method: 'Browser.close' }));
        browserSocket.close();
      }
      if (proc.exitCode === null) {
        await Promise.race([new Promise((r) => proc.once('exit', r)), delay(1500)]);
        if (proc.exitCode === null) proc.kill();
      }
      server.closeAllConnections();
      await new Promise((r) => server.close(r));
      await db.close();
      await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 150 });
    });
    const portFile = await until(async () => {
      try {
        return await readFile(join(profile, 'DevToolsActivePort'), 'utf8');
      } catch {
        return null;
      }
    }, 'Chrome startup');
    const [port, browserPath] = portFile.trim().split(/\r?\n/);
    async function connect(url) {
      const ws = new WebSocket(url);
      await new Promise((resolve, reject) => {
        ws.onopen = resolve;
        ws.onerror = reject;
      });
      return ws;
    }
    browserSocket = await connect('ws://127.0.0.1:' + port + browserPath);
    const targets = await (await fetch('http://127.0.0.1:' + port + '/json/list')).json();
    socket = await connect(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
    let seq = 0;
    const pending = new Map(),
      runtimeErrors = [];
    socket.onmessage = (e) => {
      const msg = JSON.parse(e.data);
      if (msg.method === 'Runtime.exceptionThrown')
        runtimeErrors.push(msg.params.exceptionDetails.text);
      if (pending.has(msg.id)) {
        const { resolve, reject } = pending.get(msg.id);
        pending.delete(msg.id);
        msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result);
      }
    };
    const call = (method, params = {}) =>
      new Promise((resolve, reject) => {
        const id = ++seq;
        const timeout = setTimeout(() => {
          pending.delete(id);
          reject(new Error('Browser did not respond to ' + method));
        }, 7000);
        pending.set(id, {
          resolve: (v) => {
            clearTimeout(timeout);
            resolve(v);
          },
          reject: (e) => {
            clearTimeout(timeout);
            reject(e);
          },
        });
        socket.send(JSON.stringify({ id, method, params }));
      });
    async function js(expression) {
      const v = await call('Runtime.evaluate', {
        expression,
        returnByValue: true,
        awaitPromise: true,
      });
      if (v.exceptionDetails)
        throw new Error(v.exceptionDetails.exception?.description || v.exceptionDetails.text);
      return v.result.value;
    }
    const has = (text) =>
      until(() => js('document.body?.innerText.includes(' + JSON.stringify(text) + ')'), text);
    const click = (label) =>
      until(
        () =>
          js(
            `(()=>{const b=[...document.querySelectorAll('button,a')].find(x=>x.textContent.trim()===${JSON.stringify(label)} && !x.disabled);if(!b)return false;b.click();return true})()`,
          ),
        label,
      );
    const input = (selector, value) =>
      js(
        `(()=>{const el=document.querySelector(${JSON.stringify(selector)});Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el),'value').set.call(el,${JSON.stringify(value)});el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));})()`,
      );
    await call('Runtime.enable');
    await call('Page.enable');
    await call('Emulation.setDeviceMetricsOverride', {
      width: 1280,
      height: 800,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await call('Page.navigate', { url });
    await click('Create an account');
    await input('[name=name]', 'Tester');
    await input('[name=email]', 'browser@test.invalid');
    await input('[name=password]', 'test-browser-pass');
    await click('Create account');
    await has('Your completed attempts will appear here.');
    assert.equal(await js('document.documentElement.scrollWidth<=innerWidth'), true);
    await call('Network.enable');
    await call('Network.emulateNetworkConditions', {
      offline: true,
      latency: 0,
      downloadThroughput: 0,
      uploadThroughput: 0,
    });
    await js("location.hash='library'");
    await has('Connection lost');
    await call('Network.emulateNetworkConditions', {
      offline: false,
      latency: 0,
      downloadThroughput: -1,
      uploadThroughput: -1,
    });
    await click('Retry search');
    await has(seed.length + ' available');
    await js("location.hash='dashboard'");
    await click('Open question ↗');
    await click('Start attempt');
    await has('Countdown');
    await has('Running');
    await click('Pause');
    await has('Paused');
    await call('Page.reload');
    await has('Paused');
    await click('Resume');
    await has('Running');
    shift += 21 * 60000;
    await call('Page.reload');
    await has('Find explanation on YouTube');
    assert.match(await js("document.querySelector('a[href*=youtube]').href"), /Two%20Sum/);
    await click('Pause');
    await has('Paused');
    assert.equal(await js("!!document.querySelector('a[href*=youtube]')"), false);
    await input('[name=help]', 'Small hint');
    await click('Complete attempt');
    await has('Attempt saved');
    await click('Reveal or write my notes');
    await has('What should I remember next time?');
    await input('section form textarea', 'Look for a complement.');
    await click('Save notes');
    await has('Notes saved.');
    shift += 2 * DAY;
    await call('Page.reload');
    await has('Recall the approach');
    assert.equal(await js("document.body.innerText.includes('Look for a complement.')"), false);
    await js("location.hash='revision'");
    await has('Reinforce an assisted solve');
    await click('Two Sum');
    await has('Revision attempt');
    await click('Reveal or write my notes');
    await until(
      () => js("document.querySelector('textarea')?.value==='Look for a complement.'"),
      'saved recall notes',
    );
    await call('Emulation.setDeviceMetricsOverride', {
      width: 390,
      height: 844,
      deviceScaleFactor: 1,
      mobile: true,
    });
    for (const view of ['dashboard', 'library', 'progress', 'revision', 'history', 'settings']) {
      await js('location.hash=' + JSON.stringify(view));
      await delay(150);
      assert.equal(
        await js('document.documentElement.scrollWidth<=innerWidth'),
        true,
        view + ' mobile overflow',
      );
    }
    await js("document.getElementById('main-content').focus()");
    await call('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', windowsVirtualKeyCode: 9 });
    await call('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', windowsVirtualKeyCode: 9 });
    assert.equal(await js("document.activeElement.matches(':focus-visible')"), true);
    await click('Sign out');
    await has('Welcome back');
    assert.deepEqual(runtimeErrors, []);
  },
);
