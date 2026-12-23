const { gradeCode, gradeQuiz } = require('../services/validator');
const content = require('../content');
const solutions = require('../content/solutions');
const { t } = require('../content/helpers');

describe('validation engine', () => {
  const challenge = {
    tests: [
      t.el('nav', 'nav', 'nav'),
      t.el('links', '3 links', 'nav a', 3),
      t.attr('alt', 'alt', 'img', 'alt', '\\S'),
      t.text('h1', 'h1', 'h1', 'soul'),
      t.css('flex', 'flex', 'nav ul', 'display', '^flex$'),
      t.css('bg', 'bg', '.card', 'background|background-color'),
      t.css('hover', 'hover', 'nav a', 'color', '', 'hover'),
      t.media('mq', 'mq', 'max-width', 'nav ul', 'flex-direction', 'column'),
      t.src('kf', 'keyframes', 'css', '@keyframes\\s+\\w+'),
      t.noSrc('noinner', 'no innerHTML', 'js', 'innerHTML'),
      t.js('beh', 'behaviour', 'return true'),
    ],
  };
  const good = {
    html: '<h1>A Soul</h1><nav class="n"><ul><li><a>1</a></li><li><a>2</a></li><li><a>3</a></li></ul></nav><img src="x" alt="Logo"><div class="card"></div>',
    css: '.n ul { display: flex } .card { background-color: navy } nav a:hover { color: gold } @media (max-width: 600px) { nav ul { flex-direction: column } } @keyframes pulse { from { opacity: 0 } }',
    js: 'el.textContent = x;',
  };

  test('a correct submission passes every static check', () => {
    const r = gradeCode(challenge, good, { beh: true });
    expect(r.results.filter((x) => !x.passed)).toEqual([]);
    expect(r.allPassed).toBe(true);
  });

  test('each requirement fails independently with a message', () => {
    const r = gradeCode(challenge, { html: '<img src=x alt=""><nav><a>1</a></nav>', css: 'nav ul { display: block }', js: 'el.innerHTML = x' });
    const failed = Object.fromEntries(r.results.map((x) => [x.id, x.passed]));
    expect(failed).toMatchObject({ nav: true, links: false, alt: false, h1: false, flex: false, bg: false, hover: false, mq: false, kf: false, noinner: false, beh: false });
    expect(r.results.every((x) => typeof x.message === 'string')).toBe(true);
  });

  test('client-run JS results are flagged and never assumed true', () => {
    const r = gradeCode(challenge, good, {});
    const beh = r.results.find((x) => x.id === 'beh');
    expect(beh).toMatchObject({ passed: false, client: true });
  });

  test('scripts in player HTML are parsed, never executed', () => {
    global.__pwned = false;
    gradeCode(challenge, { html: '<script>global.__pwned = true; process.exit(1)</script><nav></nav>' });
    expect(global.__pwned).toBe(false);
  });

  test('CSS syntax errors are reported', () => {
    const r = gradeCode({ tests: [t.css('c', 'c', 'nav', 'display')] }, { html: '<nav></nav>', css: 'nav { display: flex' });
    expect(r.results[0].message).toMatch(/CSS syntax error/);
  });

  test('quizzes pass at the configured ratio and do not reveal answers', () => {
    const quiz = { passRatio: 0.75, quiz: [{ question: 'a', options: ['x', 'y'], answer: 1 }, { question: 'b', options: ['x', 'y'], answer: 0 }, { question: 'c', options: ['x', 'y'], answer: 0 }, { question: 'd', options: ['x', 'y'], answer: 1 }] };
    expect(gradeQuiz(quiz, [1, 0, 0, 1]).allPassed).toBe(true);
    const r = gradeQuiz(quiz, [1, 0, 1, 1]);
    expect(r.allPassed).toBe(true);
    expect(r.ratio).toBe(0.75);
    expect(gradeQuiz(quiz, [1, 1, 1, 1]).allPassed).toBe(false);
    expect(JSON.stringify(r.results)).not.toMatch(/"answer"/);
  });
});

describe('content quality', () => {
  test('every code challenge starter fails at least one requirement (no free clears)', () => {
    for (const s of content.stages.filter((x) => x.challenge.type === 'code')) {
      const r = gradeCode(s.challenge, s.challenge.starter, {});
      expect({ slug: s.slug, allPassed: r.allPassed }).toEqual({ slug: s.slug, allPassed: false });
    }
  });

  test('every code stage and code boss has a reference solution that passes every server-side check', () => {
    const codeNodes = content.stages.filter((x) => x.challenge.type === 'code');
    expect(codeNodes.length).toBeGreaterThan(30);
    for (const s of codeNodes) {
      expect({ slug: s.slug, hasSolution: Boolean(solutions[s.slug]) }).toEqual({ slug: s.slug, hasSolution: true });
      // js behaviour tests are verified in the frontend sandbox test suite; here they count as passed.
      const client = Object.fromEntries(s.challenge.tests.filter((x) => x.type === 'js').map((x) => [x.id, true]));
      const r = gradeCode(s.challenge, solutions[s.slug], client);
      const failed = r.results.filter((x) => !x.passed).map((x) => `${x.id}: ${x.message}`);
      expect({ slug: s.slug, failed }).toEqual({ slug: s.slug, failed: [] });
    }
  });

  test('non-editable files always come from the starter (a CSS-only stage ignores submitted HTML)', () => {
    const stage = content.stages.find((x) => x.slug === 'w2-css-selectors');
    const sneaky = { html: '<style>#title{color:red}.card{background:red}nav a{text-decoration:none}nav a:hover{color:red}</style>', css: '' };
    expect(gradeCode(stage.challenge, sneaky, {}).allPassed).toBe(false);
  });

  test('quiz answers are spread across positions (no "always pick B")', () => {
    const counts = [0, 0, 0, 0];
    const all = content.stages.flatMap((s) => s.challenge.quiz || []);
    for (const qq of all) counts[qq.answer] += 1;
    for (const c of counts) expect(c / all.length).toBeLessThan(0.45);
  });

  test('every JS test compiles and every regex is valid', () => {
    for (const s of content.stages) {
      for (const test of s.challenge.tests || []) {
        if (test.pattern) expect(() => new RegExp(test.pattern)).not.toThrow();
        if (test.type === 'js') expect(() => new Function('doc', 'cs', `return (async () => {${test.code}})()`)).not.toThrow();
      }
    }
  });

  test('every world has stages, mid bosses and exactly one final boss, and loot exists', () => {
    const itemSlugs = new Set(content.items.map((i) => i.slug));
    for (const w of content.worlds) {
      const nodes = content.stages.filter((s) => s.world === w.slug);
      expect(nodes.filter((s) => s.kind === 'stage').length).toBeGreaterThanOrEqual(6);
      expect(nodes.filter((s) => s.kind === 'boss' && !s.isFinalBoss).length).toBeGreaterThanOrEqual(2);
      expect(nodes.filter((s) => s.isFinalBoss).length).toBe(1);
      for (const n of nodes) {
        expect((n.challenge.hints || []).length).toBeGreaterThan(0);
        for (const slug of n.rewards.items || []) expect(itemSlugs.has(slug)).toBe(true);
      }
    }
  });
});
