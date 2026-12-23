/* See world3.js for the sandbox test API (doc, cs.*). runtime "ts" strips TypeScript types before running. */
const { t, q, quizStage, codeStage, boss } = require('../helpers');

const W = 'eden-protocol';
const R = (gold, iq, diamonds = 0, items = []) => ({ gold, iq, diamonds, items });

module.exports = [
  codeStage({
    slug: 'w4-typescript-basics', world: W, order: 1, difficulty: 3, tags: ['ts'],
    title: 'TypeScript: Types That Protect',
    description: 'Teach the compiler what your data looks like, and it will catch your mistakes.',
    objectives: ['Annotate parameters and return types', 'Describe objects with interfaces', 'Use optional properties'],
    lesson: {
      sections: [
        { heading: 'Why TypeScript', body: 'TypeScript is JavaScript with types. Your editor catches typos, wrong arguments and missing properties before the code ever runs — huge in big teams.' },
        { heading: 'Annotations & interfaces', body: 'Annotate with a colon. Interfaces describe object shapes; ? makes a property optional.', code: 'interface Plant {\n  name: string;\n  height: number;\n  rare?: boolean;\n}\n\nfunction describe(plant: Plant): string {\n  return `${plant.name} (${plant.height}cm)`;\n}' },
        { heading: 'In this arena', body: 'Your code is type-stripped and run; the tests check both the behaviour and that you wrote the types.' },
      ],
      keyPoints: ['param: Type and ): ReturnType', 'interface Name { field: type }', 'field?: type is optional'],
    },
    challenge: {
      editors: ['js'],
      runtime: 'ts',
      instructions: 'Write TypeScript:\n• an interface Seed with name: string, days: number and optional rare?: boolean\n• a function label(seed: Seed): string returning "<name> - <days> days", adding " ★" at the end when rare is true',
      starter: { html: '', css: '', js: '// interface Seed { ... }\n\nfunction label(seed) {\n\n}\n' },
      tests: [
        t.src('iface', 'Declares interface Seed', 'js', 'interface\\s+Seed\\s*\\{'),
        t.src('optional', 'rare is an optional boolean', 'js', 'rare\\?\\s*:\\s*boolean'),
        t.src('typed', 'label is typed (seed: Seed): string', 'js', 'label\\s*\\(\\s*seed\\s*:\\s*Seed\\s*\\)\\s*:\\s*string'),
        t.js('basic', 'label({name:"Fern",days:12}) works', 'return label({ name: "Fern", days: 12 }) === "Fern - 12 days" || "got " + JSON.stringify(label({ name: "Fern", days: 12 }));'),
        t.js('rare', 'Rare seeds end with " ★"', 'return label({ name: "Moonlily", days: 40, rare: true }) === "Moonlily - 40 days ★" || "got " + JSON.stringify(label({ name: "Moonlily", days: 40, rare: true }));'),
      ],
      hints: ['Template string: `${seed.name} - ${seed.days} days`', 'Append the star with a ternary: (seed.rare ? " ★" : "")'],
    },
    rewards: R(120, 1),
  }),

  codeStage({
    slug: 'w4-typed-utilities', world: W, order: 2, difficulty: 4, tags: ['ts'],
    title: 'Generics & Typed Utilities',
    description: 'Write tools that work for any type — safely.',
    objectives: ['Write generic functions', 'Use union types', 'Use keyof and Record'],
    lesson: {
      sections: [
        { heading: 'Generics', body: 'A generic <T> lets a function keep type information for any input.', code: 'function first<T>(items: T[]): T | undefined {\n  return items[0];\n}' },
        { heading: 'Unions, keyof, Record', body: 'type Status = "idle" | "loading" | "done" limits a value to known strings. keyof T is the union of T\'s keys. Record<string, T[]> is an object whose values are arrays of T.' },
      ],
      keyPoints: ['function f<T>(x: T): T', 'type A = "x" | "y"', 'keyof T, Record<K, V>'],
    },
    challenge: {
      editors: ['js'],
      runtime: 'ts',
      instructions: 'Write:\n• type Status = "idle" | "growing" | "bloomed"\n• a generic function groupBy<T>(items: T[], key: keyof T): Record<string, T[]> that groups items by the value of key',
      starter: { html: '', css: '', js: 'function groupBy(items, key) {\n\n}\n' },
      tests: [
        t.src('union', 'Declares the Status union type', 'js', 'type\\s+Status\\s*=\\s*["\']\\w+["\']\\s*\\|'),
        t.src('generic', 'groupBy is generic over T', 'js', 'groupBy\\s*<\\s*T\\s*>'),
        t.src('keyof', 'key is typed keyof T', 'js', 'key\\s*:\\s*keyof\\s+T'),
        t.js('group', 'Groups items by key', 'const g = groupBy([{ n: "a", s: "idle" }, { n: "b", s: "bloomed" }, { n: "c", s: "idle" }], "s"); return (g.idle && g.idle.length === 2 && g.bloomed.length === 1) || "got " + JSON.stringify(g);'),
        t.js('empty', 'Empty input gives {}', 'return JSON.stringify(groupBy([], "x")) === "{}";'),
      ],
      hints: ['Start with const result: Record<string, T[]> = {};', 'const k = String(item[key]); (result[k] ||= []).push(item);'],
    },
    rewards: R(125, 1),
  }),

  codeStage({
    slug: 'w4-state-management', world: W, order: 3, difficulty: 4, tags: ['js', 'architecture'],
    title: 'State Management: Reducers & Stores',
    description: 'One source of truth keeps the garden in balance.',
    objectives: ['Write a pure reducer', 'Update state immutably', 'Build a tiny store with subscribe'],
    lesson: {
      sections: [
        { heading: 'Reducers', body: 'A reducer is a pure function (state, action) → newState. It never mutates; it returns new objects. This is how Redux and React\'s useReducer work.', code: 'function reducer(state, action) {\n  switch (action.type) {\n    case "add": return [...state, action.item];\n    default: return state;\n  }\n}' },
        { heading: 'Stores', body: 'A store holds state, applies actions through the reducer, and notifies subscribers. Centralising updates makes bugs reproducible.' },
      ],
      keyPoints: ['Reducers are pure', 'Return new arrays/objects — never mutate', 'dispatch → reducer → notify subscribers'],
    },
    challenge: {
      editors: ['js'],
      instructions: 'Implement:\n• gardenReducer(state, action) for an array of { id, name, watered }\n  - "plant": appends { id: action.id, name: action.name, watered: false }\n  - "water": sets watered: true on the plant with action.id\n  - "remove": removes the plant with action.id\n  - unknown actions return the same state\n  - never mutate the input array\n• createStore(reducer, initial) returning { getState, dispatch, subscribe }; subscribe(fn) calls fn after each dispatch',
      starter: { html: '', css: '', js: 'function gardenReducer(state, action) {\n\n}\n\nfunction createStore(reducer, initial) {\n\n}\n' },
      tests: [
        t.js('plant', '"plant" adds a plant', 'const s = gardenReducer([], { type: "plant", id: 1, name: "Fern" }); return (s.length === 1 && s[0].name === "Fern" && s[0].watered === false) || JSON.stringify(s);'),
        t.js('water', '"water" waters the right plant', 'const s = gardenReducer([{ id: 1, name: "A", watered: false }, { id: 2, name: "B", watered: false }], { type: "water", id: 2 }); return (s[1].watered === true && s[0].watered === false) || JSON.stringify(s);'),
        t.js('pure', 'The input state is never mutated', 'const before = [{ id: 1, name: "A", watered: false }]; const frozen = JSON.stringify(before); gardenReducer(before, { type: "water", id: 1 }); gardenReducer(before, { type: "plant", id: 2, name: "B" }); return JSON.stringify(before) === frozen || "the original state changed";'),
        t.js('remove', '"remove" and unknown actions work', 'const st = [{ id: 1, name: "A", watered: false }]; return (gardenReducer(st, { type: "remove", id: 1 }).length === 0 && gardenReducer(st, { type: "???" }) === st) || "remove or default case is wrong";'),
        t.js('store', 'createStore dispatches and notifies', 'const store = createStore(gardenReducer, []); let calls = 0; store.subscribe(() => calls++); store.dispatch({ type: "plant", id: 7, name: "Ivy" }); return (store.getState().length === 1 && calls === 1) || "state: " + JSON.stringify(store.getState()) + ", calls: " + calls;'),
      ],
      hints: ['Use map for "water" and filter for "remove" — both return new arrays.', 'In createStore keep `let state = initial` and an array of listeners.'],
    },
    rewards: R(130, 1),
  }),

  boss({
    slug: 'w4-boss-hydra-of-state', world: W, order: 4, difficulty: 4, tags: ['ts', 'architecture'],
    title: 'The Hydra of State',
    description: 'Cut one head of duplicated state and two more grow back.',
    objectives: ['Model typed state transitions with a reducer in TypeScript'],
    lesson: { sections: [{ heading: 'Battle briefing', body: 'Write a typed reducer with a discriminated union of actions. Every correct transition severs a head for good.' }], keyPoints: [] },
    boss: {
      name: 'The Hydra', title: 'Many-Headed State', sprite: '🐉', color: '#2ECC40', hp: 1000, attack: 26,
      personality: 'Every head believes it holds the truth. None of them agree.',
      intro: ['We are many. We are inconsistent. We are... everywhere.', 'Which head holds the real state, little soul? Guess wrong and we bite.'],
      taunts: ['Out of sync! Out of sync!', 'Another head grows from your mutation!'],
      defeatLine: 'One... single... source of truth...',
      victoryLine: 'More heads, more chaos.',
    },
    challenge: {
      editors: ['js'],
      runtime: 'ts',
      instructions: 'Write in TypeScript:\n• type Action = { type: "grow"; amount: number } | { type: "prune" } | { type: "reset" }\n• interface TreeState { height: number; branches: number }\n• treeReducer(state: TreeState, action: Action): TreeState\n  - grow: height += amount, and branches += 1 for every 10 height gained (use Math.floor(amount / 10))\n  - prune: branches - 1, never below 0\n  - reset: { height: 0, branches: 0 }\n  - never mutate state',
      starter: { html: '', css: '', js: '// type Action = ...\n// interface TreeState { ... }\n\nfunction treeReducer(state, action) {\n\n}\n' },
      tests: [
        t.src('union', 'Action is a discriminated union', 'js', 'type\\s+Action\\s*=[\\s\\S]*type\\s*:\\s*["\']grow["\'][\\s\\S]*\\|'),
        t.src('iface', 'TreeState interface declared', 'js', 'interface\\s+TreeState'),
        t.src('typed', 'treeReducer is typed', 'js', 'treeReducer\\s*\\(\\s*state\\s*:\\s*TreeState\\s*,\\s*action\\s*:\\s*Action\\s*\\)\\s*:\\s*TreeState'),
        t.js('grow', 'grow adds height and branches', 'const s = treeReducer({ height: 5, branches: 0 }, { type: "grow", amount: 25 }); return (s.height === 30 && s.branches === 2) || JSON.stringify(s);'),
        t.js('prune', 'prune never goes below 0', 'const s = treeReducer({ height: 5, branches: 0 }, { type: "prune" }); const s2 = treeReducer({ height: 5, branches: 3 }, { type: "prune" }); return (s.branches === 0 && s2.branches === 2) || JSON.stringify([s, s2]);'),
        t.js('reset', 'reset returns zeros without mutating', 'const st = { height: 9, branches: 4 }; const s = treeReducer(st, { type: "reset" }); return (s.height === 0 && s.branches === 0 && st.height === 9) || "reset failed or mutated state";'),
      ],
      hints: ['switch (action.type) narrows the union — TypeScript then knows action.amount exists for "grow".', 'Return { ...state, height: state.height + action.amount, ... }'],
    },
    rewards: R(280, 2, 6, ['greater-health-potion', 'sage-elixir']),
  }),

  codeStage({
    slug: 'w4-testing', world: W, order: 5, difficulty: 4, tags: ['js', 'testing'],
    title: 'Testing: Build Your Own Test Runner',
    description: 'Understand testing frameworks by building a tiny one.',
    objectives: ['Understand test/expect APIs', 'Collect passes and failures', 'Compare values deeply'],
    lesson: {
      sections: [
        { heading: 'What tests do', body: 'Automated tests run your code with known inputs and compare the output with what you expect. Frameworks like Jest or Vitest give you test(name, fn) and expect(value).toBe(expected).' , code: 'test("adds", () => {\n  expect(sum([1, 2])).toBe(3);\n});' },
        { heading: 'Unit, integration, e2e', body: 'Unit tests check one function. Integration tests check pieces working together (like this game\'s API tests). End-to-end tests drive a real browser. A healthy project has many unit tests, fewer integration tests and a handful of e2e tests.' },
      ],
      keyPoints: ['test(name, fn) + expect(x).toBe(y)', 'Failing expectations throw', 'Unit → integration → e2e pyramid'],
    },
    challenge: {
      editors: ['js'],
      instructions: 'Build a mini test runner:\n• expect(actual) returns { toBe(expected), toEqual(expected) }\n  - toBe uses ===, toEqual compares with JSON.stringify\n  - both throw an Error when they fail\n• test(name, fn) runs fn; it records { name, passed } into the global array results (passed = false if fn throws)\n• results starts as an empty array',
      starter: { html: '', css: '', js: 'const results = [];\n\nfunction expect(actual) {\n\n}\n\nfunction test(name, fn) {\n\n}\n' },
      tests: [
        t.js('tobe', 'toBe passes and fails correctly', 'try { expect(2).toBe(2); } catch (e) { return "toBe(2) on 2 threw"; } try { expect(2).toBe(3); return "toBe(3) on 2 should throw"; } catch (e) { return true; }'),
        t.js('toequal', 'toEqual compares structure', 'try { expect({ a: [1] }).toEqual({ a: [1] }); } catch (e) { return "equal objects should pass"; } try { expect({ a: 1 }).toEqual({ a: 2 }); return "different objects should throw"; } catch (e) { return true; }'),
        t.js('pass', 'test() records a passing test', 'results.length = 0; test("ok", () => expect(1).toBe(1)); return (results.length === 1 && results[0].name === "ok" && results[0].passed === true) || JSON.stringify(results);'),
        t.js('fail', 'test() records a failing test without crashing', 'results.length = 0; try { test("bad", () => expect(1).toBe(2)); } catch (e) { return "test() must catch the error"; } return (results[0] && results[0].passed === false) || JSON.stringify(results);'),
      ],
      hints: ['toBe(expected) { if (actual !== expected) throw new Error("..."); }', 'In test(): try { fn(); results.push({ name, passed: true }); } catch { ... }'],
    },
    rewards: R(135, 1),
  }),

  codeStage({
    slug: 'w4-security', world: W, order: 6, difficulty: 4, tags: ['js', 'security'],
    title: 'Security: Stopping XSS',
    description: 'Corruption enters through every input you trust.',
    objectives: ['Understand XSS', 'Escape untrusted text', 'Validate URLs'],
    lesson: {
      sections: [
        { heading: 'Cross-site scripting (XSS)', body: 'If you put user text into innerHTML, a comment like <img src=x onerror="stealCookies()"> becomes running code in every visitor\'s browser. Treat all user input as hostile.' },
        { heading: 'Defences', body: 'Use textContent instead of innerHTML. When you must build HTML strings, escape & < > " \'. Reject dangerous URL schemes like javascript:. Keep auth tokens in httpOnly cookies (like Code Souls does) so scripts cannot read them.' , code: 'el.textContent = comment;        // safe\nel.innerHTML = comment;          // DANGEROUS' },
      ],
      keyPoints: ['Never innerHTML untrusted data', 'Escape & < > " \'', 'Block javascript: URLs'],
    },
    challenge: {
      editors: ['js'],
      instructions: 'Implement:\n• escapeHtml(str): replaces & < > " \' with &amp; &lt; &gt; &quot; &#39;\n• safeUrl(url): returns url if it starts with http:// or https:// (case-insensitive), otherwise "#"\n• addComment(text): appends an <li> with the text to #comments WITHOUT using innerHTML',
      starter: { html: '<ul id="comments"></ul>', css: '', js: 'function escapeHtml(str) {\n\n}\n\nfunction safeUrl(url) {\n\n}\n\nfunction addComment(text) {\n\n}\n' },
      tests: [
        t.js('escape', 'escapeHtml escapes all 5 characters', 'const out = escapeHtml(`<a href="x">Tom & Jerry\'s</a>`); return out === "&lt;a href=&quot;x&quot;&gt;Tom &amp; Jerry&#39;s&lt;/a&gt;" || "got " + out;'),
        t.js('url', 'safeUrl blocks javascript: URLs', 'return (safeUrl("JavaScript:alert(1)") === "#" && safeUrl("https://eden.dev") === "https://eden.dev" && safeUrl("data:text/html,x") === "#") || "safeUrl is not strict enough";'),
        t.js('comment', 'addComment renders text, not HTML', 'addComment("<img src=x onerror=boom()>"); const li = cs.$$("#comments li").pop(); return (li && !li.querySelector("img") && li.textContent.includes("<img")) || "the comment was rendered as HTML";'),
        t.noSrc('noinner', 'No innerHTML in your code', 'js', 'innerHTML'),
      ],
      hints: ['Escape & first, otherwise you will double-escape the others.', 'li.textContent = text is all addComment needs.'],
    },
    rewards: R(140, 1),
  }),

  codeStage({
    slug: 'w4-performance', world: W, order: 7, difficulty: 4, tags: ['js', 'performance'],
    title: 'Web Performance',
    description: 'A slow garden withers. Make every interaction instant.',
    objectives: ['Debounce expensive work', 'Memoize pure functions', 'Lazy-load images'],
    lesson: {
      sections: [
        { heading: 'Do less work', body: 'Debouncing waits until the user stops typing before searching. Memoizing caches results of pure functions. Both avoid repeating work.' , code: 'function debounce(fn, ms) {\n  let timer;\n  return (...args) => {\n    clearTimeout(timer);\n    timer = setTimeout(() => fn(...args), ms);\n  };\n}' },
        { heading: 'Load less', body: 'Lazy-load offscreen images with loading="lazy", compress images, split code, and measure with Lighthouse and the Core Web Vitals (LCP, INP, CLS).' },
      ],
      keyPoints: ['debounce search inputs', 'memoize pure expensive functions', 'loading="lazy" + measure with Lighthouse'],
    },
    challenge: {
      editors: ['js'],
      instructions: 'Implement:\n• debounce(fn, ms): returns a function that only calls fn once, ms after the LAST call, with the last arguments\n• memoize(fn): returns a function that caches results by its first argument and calls fn only once per argument',
      starter: { html: '', css: '', js: 'function debounce(fn, ms) {\n\n}\n\nfunction memoize(fn) {\n\n}\n' },
      tests: [
        t.js('debounce', 'debounce calls once with the last args', 'let calls = []; const d = debounce((x) => calls.push(x), 30); d(1); d(2); d(3); await cs.tick(60); return (calls.length === 1 && calls[0] === 3) || "calls: " + JSON.stringify(calls);'),
        t.js('delay', 'debounce waits before calling', 'let n = 0; const d = debounce(() => n++, 40); d(); await cs.tick(10); const early = n; await cs.tick(60); return (early === 0 && n === 1) || "called too early or not at all";'),
        t.js('memo', 'memoize caches results', 'let n = 0; const slowSquare = (x) => { n++; return x * x; }; const m = memoize(slowSquare); return (m(4) === 16 && m(4) === 16 && m(5) === 25 && n === 2) || "fn was called " + n + " times";'),
      ],
      hints: ['Keep the timer in a closure and clearTimeout it on each call.', 'Use a Map: if (!cache.has(x)) cache.set(x, fn(x)); return cache.get(x);'],
    },
    rewards: R(140, 1),
  }),

  boss({
    slug: 'w4-boss-blight-of-bloat', world: W, order: 8, difficulty: 5, tags: ['js', 'security', 'performance'],
    title: 'The Blight of Bloat',
    description: 'A creeping rot of slow, unsafe code smothering the garden.',
    objectives: ['Build a fast and safe live search'],
    lesson: { sections: [{ heading: 'Battle briefing', body: 'Build a live search that is debounced (fast) and renders results safely (secure). The Blight feeds on wasted work and injected scripts.' }], keyPoints: [] },
    boss: {
      name: 'The Blight', title: 'Rot of a Thousand Requests', sprite: '🦠', color: '#3D9970', hp: 1200, attack: 30,
      personality: 'It grows with every unnecessary request and every unescaped string.',
      intro: ['Moooore requests... moooore re-renders...', 'Every keystroke feeds me. Every innerHTML lets me in.'],
      taunts: ['Another request! Delicious!', 'Your scripts run in MY garden now!'],
      defeatLine: 'Too... efficient... too... clean...',
      victoryLine: 'The rot spreads.',
    },
    challenge: {
      editors: ['js'],
      instructions: 'Build a live search:\n• typing in #q triggers search(query) only after 200ms of no typing (debounce)\n• search(query) fetches "/api/plants?q=<query>" (encode the query with encodeURIComponent) and renders each result name as an <li> in #results (replace old results)\n• results are rendered as TEXT (never HTML)\n• expose search as a global function',
      starter: { html: '<input id="q" placeholder="Search plants">\n<ul id="results"></ul>', css: '', js: '// Purge the Blight\n' },
      tests: [
        t.js('render', 'search renders results', 'cs.mockFetch(() => ({ status: 200, body: [{ name: "Fern" }, { name: "Moss" }] })); await search("f"); return cs.$$("#results li").map((l) => l.textContent).join(",") === "Fern,Moss" || "rendered: " + cs.$$("#results li").map((l) => l.textContent).join(",");'),
        t.js('encode', 'The query is URL-encoded', 'let url = ""; cs.mockFetch((u) => { url = u; return { status: 200, body: [] }; }); await search("rose & ivy"); return url.includes("q=rose%20%26%20ivy") || "fetched: " + url;'),
        t.js('safe', 'Results are rendered as text', 'cs.mockFetch(() => ({ status: 200, body: [{ name: "<img src=x onerror=hack()>" }] })); await search("x"); const li = cs.$("#results li"); return (li && !li.querySelector("img")) || "a result was rendered as HTML";'),
        t.js('debounce', 'Typing is debounced (one request)', 'let calls = 0; cs.mockFetch(() => { calls++; return { status: 200, body: [] }; }); const q = cs.$("#q"); cs.type(q, "f"); cs.type(q, "fe"); cs.type(q, "fer"); await cs.tick(80); const early = calls; await cs.tick(300); return (early === 0 && calls === 1) || "requests: " + calls + " (early: " + early + ")";'),
        t.noSrc('noinner', 'No innerHTML in your code', 'js', 'innerHTML'),
      ],
      hints: ['Listen to the "input" event on #q and call a debounced version of search.', 'Clear old results with list.textContent = "" (that is safe).'],
    },
    rewards: R(340, 2, 6, ['time-crystal', 'scholars-bundle']),
  }),

  codeStage({
    slug: 'w4-a11y-design-systems', world: W, order: 9, difficulty: 4, tags: ['css', 'a11y', 'design-systems'],
    title: 'Design Systems & Accessibility',
    description: 'Consistent, accessible components grow into a healthy ecosystem.',
    objectives: ['Use design tokens (CSS custom properties)', 'Build component variants', 'Make components keyboard-accessible'],
    lesson: {
      sections: [
        { heading: 'Design tokens', body: 'A design system stores decisions — colors, spacing, radii — as tokens. In CSS that means custom properties on :root, reused everywhere.', code: ':root {\n  --color-primary: #2ecc40;\n  --space-2: 0.5rem;\n}\n.btn { background: var(--color-primary); padding: var(--space-2); }' },
        { heading: 'Variants & states', body: 'Components come in variants (.btn-primary, .btn-ghost) and must style every state: hover, focus-visible, disabled.' },
        { heading: 'Accessible by default', body: 'Use real <button>s, give icon buttons an aria-label, keep a visible :focus-visible outline and sufficient color contrast (4.5:1 for text).' },
      ],
      keyPoints: ['Tokens = custom properties on :root', 'var(--token) everywhere', 'Style hover, focus-visible, disabled'],
    },
    challenge: {
      editors: ['html', 'css'],
      instructions: 'Create a button system:\n• define --color-primary and --radius tokens on :root\n• .btn uses var(--color-primary) for its background and var(--radius) for border-radius\n• .btn has a :focus-visible outline\n• .btn:disabled has reduced opacity\n• in the HTML, give the icon-only button an aria-label',
      starter: {
        html: '<button class="btn">Plant seed</button>\n<button class="btn" disabled>Harvest</button>\n<button class="btn icon">🌱</button>',
        css: ':root {\n\n}\n\n.btn {\n\n}\n',
        js: '',
      },
      tests: [
        t.css('token1', '--color-primary token on :root', ':root', '--color-primary'),
        t.css('token2', '--radius token on :root', ':root', '--radius'),
        t.css('bg', '.btn background uses var(--color-primary)', '.btn', 'background|background-color', 'var\\(\\s*--color-primary'),
        t.css('radius', '.btn radius uses var(--radius)', '.btn', 'border-radius', 'var\\(\\s*--radius'),
        t.css('focus', '.btn has a :focus-visible outline', '.btn', 'outline', '\\w', 'focus-visible'),
        t.src('disabled', '.btn:disabled lowers opacity', 'css', '\\.btn:disabled\\s*\\{[^}]*opacity'),
        t.attr('aria', 'The icon button has an aria-label', 'button.icon', 'aria-label', '\\S'),
      ],
      hints: ['Tokens: :root { --color-primary: #2ecc40; --radius: 8px; }', '.btn:focus-visible { outline: 3px solid white; }'],
    },
    rewards: R(145, 1),
  }),

  quizStage({
    slug: 'w4-production-deployment', world: W, order: 10, difficulty: 4, tags: ['deployment'],
    title: 'Shipping to Production',
    description: 'Code only helps people once it is live — and stays live.',
    objectives: ['Understand builds and environments', 'Know CI/CD', 'Manage secrets and caching'],
    lesson: {
      sections: [
        { heading: 'Builds & environments', body: 'A build step compiles TypeScript, bundles and minifies code. Configuration differs per environment (development, staging, production) and comes from environment variables — never hard-coded.' },
        { heading: 'Secrets', body: 'API keys and database passwords live in environment variables or a secret manager, never in Git. In Next.js, only variables prefixed NEXT_PUBLIC_ reach the browser — so never put secrets in them.' },
        { heading: 'CI/CD & caching', body: 'Continuous Integration runs lint, type checks and tests on every push. Continuous Deployment ships automatically when they pass. Static assets get long cache lifetimes with content hashes in their file names; HTML gets short ones.' },
      ],
      keyPoints: ['Config via environment variables', 'Secrets never in Git or NEXT_PUBLIC_', 'CI runs checks, CD ships'],
    },
    challenge: {
      quiz: [
        q('Where should a database password live?', ['In the frontend code', 'In a NEXT_PUBLIC_ variable', 'In a server-side environment variable or secret manager', 'In the README'], 2, 'Secrets belong to the server environment.'),
        q('What does CI usually do on every push?', ['Deletes the database', 'Runs linting, type checks and tests', 'Sends marketing e-mails', 'Nothing'], 1, 'CI verifies every change automatically.'),
        q('Why put a content hash in asset file names (app.3f9a.js)?', ['It looks cool', 'So they can be cached forever and still update when content changes', 'To hide the code', 'Browsers require it'], 1, 'A new hash = a new URL, so long caching is safe.'),
        q('Which Next.js variable is visible in the browser?', ['DATABASE_URL', 'NEXT_PUBLIC_API_URL', 'JWT_SECRET', 'None of them'], 1, 'Only NEXT_PUBLIC_ variables are bundled into client code.'),
        q('A deployment broke production. The fastest safe response is usually to…', ['Debug live for hours', 'Roll back to the previous version, then investigate', 'Delete the server', 'Ignore it'], 1, 'Rollback first restores users; fix calmly afterwards.'),
      ],
      hints: ['If a value would be dangerous in a public GitHub repo, it is a secret.'],
    },
    rewards: R(150, 1),
  }),

  boss({
    slug: 'w4-final-null-sovereign', world: W, order: 11, difficulty: 5, tags: ['html', 'css', 'js', 'a11y'], isFinalBoss: true,
    title: 'The Null Sovereign',
    description: 'The source of all corruption. Defeat it with a complete, professional website — the capstone of your journey.',
    objectives: ['Build a complete accessible, responsive and interactive website'],
    lesson: { sections: [{ heading: 'The final capstone', body: 'Everything you learned, in one page: semantic HTML, accessible forms, Flexbox and Grid, responsive design, design tokens and JavaScript behaviour. Each requirement you complete restores a piece of the Web.' }], keyPoints: [] },
    boss: {
      name: 'The Null Sovereign', title: 'Emperor of Undefined', sprite: '👁️', color: '#B10DC9', hp: 1500, attack: 35,
      personality: 'Calm, vast and empty. It does not hate you — it simply wants everything to return null.',
      intro: ['So. The little soul crossed fire, sea and sand to reach my throne.', 'Every broken link, every unlabeled input, every page that fails on a phone... that was me.', 'Build something complete. Something that works for everyone. If you can, I cease to exist.'],
      taunts: ['null.', 'undefined is not a function — and neither are you.', 'Return null... return null...'],
      defeatLine: 'Values... everywhere... I am... defined...',
      victoryLine: 'Everything returns to null.',
    },
    challenge: {
      editors: ['html', 'css', 'js'],
      instructions: 'Build the restored homepage of the Web:\n• <header> with a <nav>; the nav contains a <button id="menu-toggle"> with aria-expanded="false" and a <ul id="menu"> of 3+ links\n• clicking #menu-toggle toggles aria-expanded between "false" and "true" and toggles the class "open" on #menu\n• <main> with an <h1> and a .features grid (display: grid, gap) of 3+ <article>s\n• a contact <form> with a labelled, required email input\n• a :root design token --accent used via var(--accent) somewhere in your CSS\n• a @media (max-width: ...) rule that sets .features to a single column\n• a <footer>',
      starter: { html: '<!-- Restore the Web -->\n', css: ':root {\n\n}\n', js: '// Bring it to life\n' },
      tests: [
        t.el('toggle', 'A #menu-toggle button with aria-expanded', 'header nav button#menu-toggle[aria-expanded]'),
        t.el('menu', '#menu has 3+ links', 'header nav #menu a', 3),
        t.js('toggles', 'The toggle updates aria-expanded and .open', 'const b = cs.$("#menu-toggle"), m = cs.$("#menu"); if (!b || !m) return "missing #menu-toggle or #menu"; const a0 = b.getAttribute("aria-expanded"); cs.click(b); const a1 = b.getAttribute("aria-expanded"), o1 = m.classList.contains("open"); cs.click(b); const a2 = b.getAttribute("aria-expanded"), o2 = m.classList.contains("open"); return (a0 === "false" && a1 === "true" && o1 && a2 === "false" && !o2) || "aria-expanded: " + [a0, a1, a2].join(" → ");'),
        t.el('h1', '<main> has an <h1>', 'main h1'),
        t.css('grid', '.features is a grid with a gap', '.features', 'display', '^grid$'),
        t.css('gap', '.features has a gap', '.features', 'gap', '\\d'),
        t.el('articles', '3+ feature articles', '.features article', 3),
        t.el('email', 'A required email input in a form', 'form input[type="email"][required]'),
        t.el('label', 'The form has a label', 'form label[for]'),
        t.css('token', '--accent token on :root', ':root', '--accent'),
        t.src('var', 'The token is used with var(--accent)', 'css', 'var\\(\\s*--accent'),
        t.media('mq', '.features collapses to one column on mobile', 'max-width', '.features', 'grid-template-columns', '^1fr$'),
        t.el('footer', 'A <footer>', 'footer'),
      ],
      hints: ['Build the HTML skeleton first — many requirements are pure structure.', 'In JS: const open = btn.getAttribute("aria-expanded") === "true"; btn.setAttribute("aria-expanded", String(!open)); menu.classList.toggle("open");'],
      parTimeSec: 1200,
      timeLimitSec: 3600,
    },
    rewards: R(500, 4, 20, ['crown-of-eden']),
  }),
];
