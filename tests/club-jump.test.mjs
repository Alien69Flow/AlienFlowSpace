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
const makePage = ({
  anchorId = 'rwaflow',
  bar = null,
  headerHeight = 0,
  headerHeightAfterScroll = headerHeight,
  titleTop,
  hash = '',
  present = true,
  shrinkAfterFrames = 0,
}) => {
  let scrollY = 0;
  let scrollToArg = null;
  let isPresent = present;
  let shrinkStarted = false;
  let shrinkDone = true;
  let shrinkFramesLeft = 0;
  const scrolledGeometry = () => scrollY > 10 && shrinkDone;
  const currentHeaderHeight = () => (scrolledGeometry() ? headerHeightAfterScroll : headerHeight);
  const currentBarTop = () => {
    if (scrolledGeometry() && Number.isFinite(bar?.topAfterScroll)) return bar.topAfterScroll;
    return bar?.top;
  };
  const title = { getBoundingClientRect: () => ({ top: titleTop - scrollY }) };
  const anchor = { querySelector: () => title };
  const barEl = bar
    ? {
        offsetHeight: bar.height,
        getBoundingClientRect: () => {
          const top = currentBarTop();
          return { top, bottom: top + bar.height, height: bar.height };
        },
      }
    : null;
  const headerEl = headerHeight
    ? {
        getBoundingClientRect: () => {
          const height = currentHeaderHeight();
          return { top: 0, bottom: height, height };
        },
      }
    : null;
  const document = {
    getElementById: (id) => (isPresent && id === anchorId ? anchor : null),
    querySelector: (selector) =>
      selector === '.af-club-index, .af-partner-chips'
        ? barEl
        : selector === '.af-club-index'
          ? barEl
          : selector === 'header'
            ? headerEl
            : null,
    documentElement: {},
  };
  const pushUrls = [];
  const window = {
    scrollY,
    innerWidth: 390,
    location: { hash, pathname: '/clubs', search: '' },
    history: {
      pushState: (_state, _title, url) => {
        pushUrls.push(url);
        window.location.hash = url;
      },
    },
    scrollTo: (options) => {
      scrollToArg = options;
      if (typeof options?.top === 'number') {
        scrollY = options.top;
        if (scrollY > 10 && shrinkAfterFrames > 0 && !shrinkStarted) {
          shrinkStarted = true;
          shrinkDone = false;
          shrinkFramesLeft = shrinkAfterFrames;
        }
      }
      window.scrollY = scrollY;
    },
  };
  const frames = [];
  const requestAnimationFrame = (callback) => {
    frames.push(() => {
      if (!shrinkDone && scrollY > 10) {
        shrinkFramesLeft -= 1;
        if (shrinkFramesLeft <= 0) shrinkDone = true;
      }
      callback();
    });
    return frames.length;
  };
  const getComputedStyle = (el) => {
    if (el === barEl) return { top: `${currentBarTop()}px` };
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
    pushUrls,
    get scrollToArg() {
      return scrollToArg;
    },
    flushFrames: () => {
      while (frames.length) frames.shift()();
    },
    flushOneFrame: () => {
      const next = frames.shift();
      if (next) next();
    },
    setPresent: (value) => {
      isPresent = value;
    },
  };
};

const assertTitleGap = (page, barBottom) => {
  const gap = page.title.getBoundingClientRect().top - barBottom;
  assert.ok(Math.abs(gap - 8) < 0.01, `expected title 8px below the bar, got ${gap}px`);
};

test('/conetworking: the sticky category chips bar is left above the title', () => {
  const page = makePage({ anchorId: 'aiflow', bar: { top: 103.4, height: 49 }, titleTop: 14000 });
  assert.equal(page.api.scrollToClubTitle('aiflow'), true);
  assert.equal(page.scrollToArg.top, 14000 - (103.4 + 49) - 8);
  assertTitleGap(page, 103.4 + 49);
});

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

test('/conetworking: hash jump keeps the title 8px below the chips bar after the header shrinks', () => {
  const page = makePage({
    anchorId: 'cashflow',
    bar: { top: 117.8, topAfterScroll: 109.8, height: 96.5 },
    headerHeight: 117.8,
    headerHeightAfterScroll: 109.8,
    titleTop: 14000,
    hash: '#cashflow',
    // La cabecera tarda varios fotogramas en encoger, como su transición CSS.
    shrinkAfterFrames: 6,
  });
  assert.equal(page.api.jumpToClubFromHash(), true);
  page.flushFrames();
  assertTitleGap(page, 109.8 + 96.5);
  assert.equal(page.window.scrollY, 14000 - (109.8 + 96.5) - 8);
});

test('/clubs: a club hidden by a filter is reached when its card appears later', () => {
  const page = makePage({ bar: { top: 109, height: 44 }, titleTop: 9000, present: false });
  let opened = null;
  let missing = null;
  page.api.jumpToClubById(
    'rwaflow',
    (id) => { opened = id; },
    (id) => { missing = id; },
  );
  assert.equal(opened, 'rwaflow');
  assert.equal(page.window.location.hash, '#rwaflow');
  page.flushOneFrame();
  assert.equal(page.scrollToArg, null, 'must wait for the card to exist');
  page.setPresent(true);
  page.flushFrames();
  assert.equal(missing, null);
  assertTitleGap(page, 109 + 44);
});

test('/clubs: clearing filters on a hidden club pushes a clean URL and keeps the filtered entry', () => {
  const page = makePage({ titleTop: 9000 });
  page.api.jumpToClubById('rwaflow', () => '');
  assert.equal(page.pushUrls.at(-1), '/clubs#rwaflow');
});

test('/clubs: warns instead of only changing the URL when the club never appears', () => {
  const page = makePage({ titleTop: 9000, present: false });
  let missing = null;
  page.api.jumpToClubById('rwaflow', undefined, (id) => { missing = id; });
  page.flushFrames();
  assert.equal(missing, 'rwaflow');
  assert.equal(page.scrollToArg, null);
});
