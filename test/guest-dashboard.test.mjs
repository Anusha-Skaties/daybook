import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { setTimeout as delay } from 'node:timers/promises';
import { JSDOM, ResourceLoader, VirtualConsole } from 'jsdom';
import { serve } from '../server/app.mjs';

const bundlePath = '/assets/daybook-demo.js';
const bundle = new URL('../public' + bundlePath, import.meta.url);

async function waitFor(check) {
  const deadline = Date.now() + 2000;
  while (!check()) {
    assert.ok(Date.now() < deadline, 'Dashboard did not render the expected state');
    await delay(10);
  }
}

test('public React briefing opens every channel and keeps task changes local', async t => {
  const url = 'https://daybook.example/?day=2026-11-30';
  const response = await serve(new Request(url), {});
  const html = await response.text();
  const requests = [];
  const errors = [];
  const console = new VirtualConsole();
  console.on('jsdomError', error => errors.push(error.message));

  class DemoAssets extends ResourceLoader {
    fetch(url) {
      const { pathname } = new URL(url);
      requests.push(pathname);
      return pathname === bundlePath ? readFile(bundle) : null;
    }
  }

  async function openDemo() {
    const dom = new JSDOM(html, {
      url, resources: new DemoAssets(), runScripts: 'dangerously', virtualConsole: console,
      beforeParse(window) {
        // jsdom lacks the native dialog methods provided by browsers.
        window.HTMLDialogElement.prototype.showModal = function () { this.open = true; };
        window.HTMLDialogElement.prototype.close = function () {
          this.open = false;
          this.dispatchEvent(new window.Event('close'));
        };
        window.fetch = async url => { requests.push(String(url)); throw Error('Unexpected fetch'); };
      }
    });
    t.after(() => dom.window.close());
    const doc = dom.window.document;
    await waitFor(() => doc.querySelectorAll('.card').length === 11);
    return doc;
  }

  const doc = await openDemo();
  assert.equal(doc.querySelector('.owner-link').pathname, '/owner');
  for (const card of doc.querySelectorAll('.card')) {
    card.click();
    await waitFor(() => doc.querySelector('dialog[open] .entries li'));
    assert.equal(doc.querySelector('#dialogTitle').textContent, card.querySelector('h3').textContent);
    doc.querySelector('#close').click();
    await waitFor(() => !doc.querySelector('dialog[open]'));
  }

  doc.querySelector('[data-channel="tasks"]').click();
  await waitFor(() => doc.querySelector('dialog[open] .task-action'));
  doc.querySelector('.task-action').click();
  await waitFor(() => doc.querySelectorAll('.entries li').length === 1);
  assert.equal(doc.querySelector('.stats b').textContent, '20');
  assert.equal(doc.querySelector('[data-channel="tasks"] .counter').textContent, '1 item');
  doc.querySelector('#close').click();
  doc.querySelector('.bottom button').click();
  await waitFor(() => doc.querySelector('dialog[open] .help h3'));
  const fresh = await openDemo();
  assert.equal(fresh.querySelector('[data-channel="tasks"] .counter').textContent, '2 items');
  assert.deepEqual(requests, [bundlePath, bundlePath]);
  assert.deepEqual(errors, []);
});
