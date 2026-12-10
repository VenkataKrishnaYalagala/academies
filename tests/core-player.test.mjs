import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import test from 'node:test';

const source = readFileSync(new URL('../core/app.js', import.meta.url), 'utf8');
function loadPlayer({ hash = '#c/0/0', stored = '{}' } = {}) {
  const app = { innerHTML: '' }, next = {}, values = new Map([['progress:sample', stored]]);
  const context = {
    window: {
      SITE: { id: 'sample', name: 'Sample school', groups: [{ name: 'Writing', courses: [{ title: 'Scene essentials', lessons: [{ title: 'A scene changes something', video: '' }] }] }] },
      CORE_CONFIG: {}, scrollTo() {}, addEventListener() {}
    },
    document: {
      getElementById(id) { return id === 'app' ? app : id === 'next' ? next : null; },
      documentElement: { style: { setProperty() {} } }
    },
    location: { hash },
    localStorage: { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) }
  };
  vm.runInNewContext(source, context, { filename: 'core/app.js' });
  return { app, next, values, context };
}

test('a valid lesson renders and completing it persists its progress', () => {
  const { app, next, values } = loadPlayer({ hash: '#l/0/0/0/0' });
  assert.match(app.innerHTML, /A scene changes something/);
  next.onclick();
  assert.equal(JSON.parse(values.get('progress:sample'))['0/0/0'], true);
});

for (const step of ['-1', '0.5']) {
  test(`an invalid lesson step (${step}) opens the first step instead of a blank page`, () => {
    const { app } = loadPlayer({ hash: `#l/0/0/0/${step}` });
    assert.match(app.innerHTML, /A scene changes something/);
    assert.match(app.innerHTML, /Finish course/);
  });
}

for (const stored of ['null', '[]', '7', '"invalid"']) {
  test(`invalid stored progress ${stored} can recover and save new progress`, () => {
    const { next, values } = loadPlayer({ hash: '#l/0/0/0/0', stored });
    next.onclick();
    assert.equal(JSON.parse(values.get('progress:sample'))['0/0/0'], true);
  });
}

test('previously saved lesson completion remains available', () => {
  const { app } = loadPlayer({ stored: '{"0/0/0":true}' });
  assert.match(app.innerHTML, /100% complete/);
});
