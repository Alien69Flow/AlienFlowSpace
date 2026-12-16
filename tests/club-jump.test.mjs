import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import vm from 'node:vm';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = readFileSync(path.join(root, 'src/lib/clubAnchor.ts'), 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText;

/** Fake page with just the geometry that scrollToClubTitle reads. */
const makePage = ({ anchorId = 'rwaflow', bar = null, headerHeight = 0, titleTop, hash = '' }) => {
  let scrollY = 0;
  let scrollToArg = null;
  const title = { getBoundingClientRect: () => ({ top: titleTop - scrollY }) };
  const anchor = { querySelector: () => title };
  const barEl = bar
    ? { offsetHeight: bar.height, getBoundingClientRect: () => ({ top: bar.top, bottom: bar.top + bar.height, height: bar.height }) }
    : null;
  const headerEl = headerHeight
    ? { getBoundingClientRect: () => ({ top: 0, bottom: headerHeight, height: headerHeight }) }
    : null;
  const document = {
    getElementById: (id) => (id === anchorId ? anchor : null),
    querySelector: (selector) => (selector === '.af-club-index' ? barEl : selector === 'header' ? headerEl : null),
    documentElement: {},
  };
  const window = {
    scrollY,
    innerWidth: 390,
    location: { hash },
    history: {
      pushState: (_state, _title, url) => {
        window.location.hash = url;
      },
    },
    scrollTo: (options) => {
      scrollToArg = options;
      if (typeof options?.top === 'number') scrollY = options.top;
      window.scrollY = scrollY;
    },
  };
  const frames = [];
  const requestAnimationFrame = (callback) => {
    frames.push(callback);
    return frames.length;
  };
  const getComputedStyle = (el) => {
    if (el === barEl) return { top: `${bar.top}px` };
    return { getPropertyValue: () => '' };
  };
  const module = { exports: {} };
  vm.runInNewContext(compiled, {
    module,
    exports: module.exports,
    document,
    window,
    getComputedStyle,
    requestAnimationFrame,
  });
  return {
    api: module.exports,
    window,
    title,
    get scrollToArg() {
      return scrollToArg;
    },
    flushFrames: () => {
      while (frames.length) frames.shift()();
    },
  };
};

const assertTitleGap = (page, barBottom) => {
  const gap = page.title.getBoundingClientRect().top - barBottom;
  assert.ok(Math.abs(gap - 8) < 0.01, `expected title 8px below the bar, got ${gap}px`);
};

test('/clubs: jumping to a club leaves its title 8px below the index bar', () => {
  const page = makePage({ bar: { top: 109, height: 44 }, titleTop: 9000 });
  assert.equal(page.api.scrollToClubTitle('rwaflow'), true);
  assert.equal(page.scrollToArg.top, 9000 - (109 + 44) - 8);
  assertTitleGap(page, 109 + 44);
});

test('/conetworking: jumping to a category leaves its title 8px below the fixed header', () => {
  const page = makePage({ anchorId: 'cashflow', bar: null, headerHeight: 103.4, titleTop: 14000 });
  assert.equal(page.api.scrollToClubTitle('cashflow'), true);
  assert.equal(page.scrollToArg.top, 14000 - 103.4 - 8);
  assertTitleGap(page, 103.4);
});

test('/clubs: loading with a hash opens the club and leaves the title below the bar', () => {
  const page = makePage({ bar: { top: 109, height: 44 }, titleTop: 9000, hash: '#rwaflow' });
  let opened = null;
  assert.equal(page.api.jumpToClubFromHash((id) => { opened = id; }), true);
  page.flushFrames();
  assert.equal(opened, 'rwaflow');
  assert.equal(page.window.location.hash, '#rwaflow');
  assertTitleGap(page, 109 + 44);
});

test('/conetworking: loading with a hash leaves the title below the fixed header', () => {
  const page = makePage({ anchorId: 'cashflow', bar: null, headerHeight: 103.4, titleTop: 14000, hash: '#cashflow' });
  assert.equal(page.api.jumpToClubFromHash(), true);
  page.flushFrames();
  assertTitleGap(page, 103.4);
});
