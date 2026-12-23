/**
 * Reference solutions for every code challenge.
 *
 * Used ONLY by automated tests (backend: static checks; frontend: browser-sandbox behaviour tests) to prove
 * that every stage and boss can be cleared. Never imported by the API and never sent to players.
 * Only the editable files are listed; the other files always come from the challenge starter.
 */
module.exports = {
  // ── World 1 ──────────────────────────────────────────────────────────
  'w1-frontend-vs-backend': {
    html: '<h1>Code Soul rising</h1>\n<p>Hello web</p>\n<a href="https://developer.mozilla.org">MDN</a>',
  },
  'w1-final-inferno-lord': {
    html: '<h1>Gate Status</h1>\n<ul><li>DNS</li><li>HTTP</li><li>CDN</li></ul>\n<a href="https://docs.example.com">Docs</a>\n<footer>All systems nominal</footer>',
  },

  // ── World 2 ──────────────────────────────────────────────────────────
  'w2-html-structure': {
    html: '<!DOCTYPE html>\n<html lang="en">\n  <head>\n    <meta charset="UTF-8">\n    <title>Abyssal Depths</title>\n  </head>\n  <body>\n    <h1>Welcome</h1>\n    <p>Dive in.</p>\n    <p>Mind the pressure.</p>\n  </body>\n</html>',
  },
  'w2-semantic-html': {
    html: '<header>\n  <nav><a href="/">Home</a> <a href="/blog">Blog</a></nav>\n</header>\n<main>\n  <article><h2>Into the deep</h2><p>Today we dove...</p></article>\n</main>\n<footer>© Abyssal Depths</footer>',
  },
  'w2-forms-and-inputs': {
    html: '<form>\n  <label for="name">Name</label>\n  <input id="name" name="name">\n  <label for="email">Email</label>\n  <input id="email" name="email" type="email" required>\n  <label for="msg">Message</label>\n  <textarea id="msg" name="msg"></textarea>\n  <button type="submit">Send</button>\n</form>',
  },
  'w2-boss-siren-of-markup': {
    html: '<article class="profile">\n  <img src="https://picsum.photos/120" alt="Portrait of the diver">\n  <h2>Coralyn</h2>\n  <p>Markup Oracle of the drowned city.</p>\n  <a href="mailto:coralyn@abyss.dev">Email me</a>\n</article>\n<form>\n  <label for="em">Email</label>\n  <input id="em" type="email" required>\n  <button type="submit">Subscribe</button>\n</form>',
  },
  'w2-css-selectors': {
    css: '#title { color: teal; }\n.card { background-color: #013; }\nnav a { text-decoration: none; }\nnav a:hover { color: gold; }',
  },
  'w2-flexbox': {
    css: '.navbar {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n}\n.navbar ul {\n  display: flex;\n  gap: 1rem;\n  list-style: none;\n}',
  },
  'w2-css-grid': {
    css: '.gallery {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n  gap: 8px;\n}\n.tile { padding: 12px; }',
  },
  'w2-boss-leviathan': {
    css: 'header { display: flex; justify-content: space-between; }\n.cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; }\n.card { padding: 1rem; border-radius: 8px; }\n@media (max-width: 600px) {\n  .cards { grid-template-columns: 1fr; }\n}',
  },
  'w2-positioning-animation': {
    css: '.card { position: relative; }\n.badge { position: absolute; top: 4px; right: 4px; }\n@keyframes drift { from { transform: translateY(0); } to { transform: translateY(-10px); } }\n.jelly { animation: drift 2s infinite alternate; }',
  },
  'w2-responsive-accessible': {
    html: '<div class="layout">\n  <img src="https://picsum.photos/400/200" alt="Shelves of a sunken library">\n  <div>\n    <h2>Sunken Library</h2>\n    <button class="icon" aria-label="Open menu">☰</button>\n  </div>\n</div>',
    css: '.layout { display: flex; gap: 1rem; }\nimg { max-width: 100%; }\nbutton:focus { outline: 3px solid gold; }\n@media (max-width: 600px) {\n  .layout { flex-direction: column; }\n}',
  },
  'w2-final-abyssal-kraken': {
    html: '<header>\n  <nav><a href="/">Home</a><a href="/reefs">Reefs</a><a href="/wrecks">Wrecks</a></nav>\n</header>\n<main>\n  <h1>The city rises</h1>\n  <img src="https://picsum.photos/600/200" alt="The rebuilt city skyline">\n  <section class="features">\n    <article><h2>Reefs</h2></article>\n    <article><h2>Wrecks</h2></article>\n    <article><h2>Trench</h2></article>\n  </section>\n  <button>Dive</button>\n</main>\n<footer>Abyssal Depths</footer>',
    css: 'header nav { display: flex; gap: 1rem; }\n.features { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; }\nbutton:hover { background-color: teal; }\n@media (max-width: 600px) {\n  .features { grid-template-columns: 1fr; }\n}',
  },

  // ── World 3 ──────────────────────────────────────────────────────────
  'w3-js-fundamentals': {
    js: 'function sum(numbers) {\n  return numbers.reduce((total, n) => total + n, 0);\n}\n\nfunction isEven(n) {\n  return n % 2 === 0;\n}\n\nfunction capitalize(word) {\n  return word.charAt(0).toUpperCase() + word.slice(1);\n}\n',
  },
  'w3-dom-manipulation': {
    js: 'const supplies = ["Water", "Map", "Compass"];\n\nconst title = document.querySelector("#title");\ntitle.textContent = "The dunes awaken";\ntitle.classList.add("glow");\nconst list = document.querySelector("#supplies");\nfor (const item of supplies) {\n  const li = document.createElement("li");\n  li.textContent = item;\n  list.appendChild(li);\n}\n',
  },
  'w3-events': {
    js: 'let count = 0;\nconst out = document.querySelector("#count");\nconst render = () => { out.textContent = String(count); };\ndocument.querySelector("#inc").addEventListener("click", () => { count++; render(); });\ndocument.querySelector("#dec").addEventListener("click", () => { count = Math.max(0, count - 1); render(); });\ndocument.querySelector("#reset").addEventListener("click", () => { count = 0; render(); });\n',
  },
  'w3-boss-sandworm': {
    js: 'const input = document.querySelector("#task");\nconst list = document.querySelector("#tasks");\ndocument.querySelector("#add").addEventListener("click", () => {\n  const text = input.value.trim();\n  if (!text) return;\n  const li = document.createElement("li");\n  li.textContent = text;\n  li.addEventListener("click", () => li.classList.toggle("done"));\n  list.appendChild(li);\n  input.value = "";\n});\n',
  },
  'w3-async-promises': {
    js: 'function wait(ms) {\n  return new Promise((resolve) => setTimeout(resolve, ms));\n}\n\nasync function getName(id) {\n  try {\n    const data = await fakeApi(id);\n    return data.name;\n  } catch (err) {\n    return "Unknown";\n  }\n}\n',
  },
  'w3-fetch-api': {
    js: 'async function loadOases() {\n  const res = await fetch("/api/oases");\n  const oases = await res.json();\n  const list = document.querySelector("#oases");\n  list.textContent = "";\n  for (const o of oases) {\n    const li = document.createElement("li");\n    li.textContent = o.name;\n    list.appendChild(li);\n  }\n  return oases;\n}\n',
  },
  'w3-form-validation': {
    js: 'document.querySelector("#signup").addEventListener("submit", (event) => {\n  event.preventDefault();\n  const email = document.querySelector("#email").value;\n  const password = document.querySelector("#password").value;\n  const error = document.querySelector("#error");\n  const result = document.querySelector("#result");\n  result.textContent = "";\n  if (!email.includes("@")) error.textContent = "Invalid email";\n  else if (password.length < 8) error.textContent = "Password too short";\n  else {\n    error.textContent = "";\n    result.textContent = "Welcome!";\n  }\n});\n',
  },
  'w3-boss-djinn-of-async': {
    js: 'async function loadCaravan() {\n  const status = document.querySelector("#status");\n  const list = document.querySelector("#list");\n  status.textContent = "Loading...";\n  list.textContent = "";\n  const res = await fetch("/api/caravan");\n  if (!res.ok) {\n    status.textContent = "Error";\n    return;\n  }\n  const items = await res.json();\n  for (const c of items) {\n    const li = document.createElement("li");\n    li.textContent = `${c.name} (${c.camels})`;\n    list.appendChild(li);\n  }\n  status.textContent = "";\n}\n',
  },
  'w3-react-components': {
    js: 'const guides = [\n  { name: "Ember", role: "Packet Spirit" },\n  { name: "Coralyn", role: "Markup Oracle" },\n  { name: "Sirocco", role: "Script Nomad" },\n];\n\nfunction Card({ title, children }) {\n  return (\n    <article className="card">\n      <h3>{title}</h3>\n      <p>{children}</p>\n    </article>\n  );\n}\n\nfunction App() {\n  return <div>{guides.map((g) => <Card key={g.name} title={g.name}>{g.role}</Card>)}</div>;\n}\n',
  },
  'w3-react-state-hooks': {
    js: 'const spells = ["Fireball", "Frost Nova", "Sandstorm", "Mirage", "Firewall"];\n\nfunction App() {\n  const [query, setQuery] = React.useState("");\n  const visible = spells.filter((s) => s.toLowerCase().includes(query.toLowerCase()));\n  return (\n    <div>\n      <input id="filter" value={query} onChange={(e) => setQuery(e.target.value)} />\n      <button id="clear" onClick={() => setQuery("")}>Clear</button>\n      <ul>{visible.map((s) => <li key={s}>{s}</li>)}</ul>\n      <p id="count">{visible.length} spells</p>\n    </div>\n  );\n}\n',
  },
  'w3-final-sun-pharaoh': {
    js: 'const relics = [\n  { id: 1, name: "Golden Scarab", weight: 2 },\n  { id: 2, name: "Sun Disk", weight: 5 },\n  { id: 3, name: "Sand Clock", weight: 3 },\n];\n\nfunction Relic({ relic, taken, onTake }) {\n  return (\n    <li className="relic">\n      {relic.name}{" "}\n      <button className="take" disabled={taken} onClick={() => onTake(relic)}>Take</button>\n    </li>\n  );\n}\n\nfunction App() {\n  const [bag, setBag] = React.useState([]);\n  const take = (relic) => setBag((b) => (b.some((r) => r.id === relic.id) ? b : [...b, relic]));\n  const weight = bag.reduce((sum, r) => sum + r.weight, 0);\n  return (\n    <div>\n      <ul>{relics.map((r) => <Relic key={r.id} relic={r} taken={bag.some((b) => b.id === r.id)} onTake={take} />)}</ul>\n      <p id="bag">Bag: {bag.length}</p>\n      <p id="weight">Weight: {weight}</p>\n    </div>\n  );\n}\n',
  },

  // ── World 4 ──────────────────────────────────────────────────────────
  'w4-typescript-basics': {
    js: 'interface Seed {\n  name: string;\n  days: number;\n  rare?: boolean;\n}\n\nfunction label(seed: Seed): string {\n  return `${seed.name} - ${seed.days} days` + (seed.rare ? " ★" : "");\n}\n',
  },
  'w4-typed-utilities': {
    js: 'type Status = "idle" | "growing" | "bloomed";\n\nfunction groupBy<T>(items: T[], key: keyof T): Record<string, T[]> {\n  const out: Record<string, T[]> = {};\n  for (const item of items) {\n    const k = String(item[key]);\n    (out[k] ||= []).push(item);\n  }\n  return out;\n}\n',
  },
  'w4-state-management': {
    js: 'function gardenReducer(state, action) {\n  switch (action.type) {\n    case "plant":\n      return [...state, { id: action.id, name: action.name, watered: false }];\n    case "water":\n      return state.map((p) => (p.id === action.id ? { ...p, watered: true } : p));\n    case "remove":\n      return state.filter((p) => p.id !== action.id);\n    default:\n      return state;\n  }\n}\n\nfunction createStore(reducer, initial) {\n  let state = initial;\n  const listeners = [];\n  return {\n    getState: () => state,\n    dispatch(action) {\n      state = reducer(state, action);\n      listeners.forEach((fn) => fn());\n    },\n    subscribe(fn) {\n      listeners.push(fn);\n    },\n  };\n}\n',
  },
  'w4-boss-hydra-of-state': {
    js: 'type Action = { type: "grow"; amount: number } | { type: "prune" } | { type: "reset" };\n\ninterface TreeState {\n  height: number;\n  branches: number;\n}\n\nfunction treeReducer(state: TreeState, action: Action): TreeState {\n  switch (action.type) {\n    case "grow":\n      return { height: state.height + action.amount, branches: state.branches + Math.floor(action.amount / 10) };\n    case "prune":\n      return { ...state, branches: Math.max(0, state.branches - 1) };\n    case "reset":\n      return { height: 0, branches: 0 };\n    default:\n      return state;\n  }\n}\n',
  },
  'w4-testing': {
    js: 'const results = [];\n\nfunction expect(actual) {\n  return {\n    toBe(expected) {\n      if (actual !== expected) throw new Error(`Expected ${expected} but got ${actual}`);\n    },\n    toEqual(expected) {\n      if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error("Values are not equal");\n    },\n  };\n}\n\nfunction test(name, fn) {\n  try {\n    fn();\n    results.push({ name, passed: true });\n  } catch (err) {\n    results.push({ name, passed: false });\n  }\n}\n',
  },
  'w4-security': {
    js: 'function escapeHtml(str) {\n  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/\'/g, "&#39;");\n}\n\nfunction safeUrl(url) {\n  return /^https?:\\/\\//i.test(url) ? url : "#";\n}\n\nfunction addComment(text) {\n  const li = document.createElement("li");\n  li.textContent = text;\n  document.querySelector("#comments").appendChild(li);\n}\n',
  },
  'w4-performance': {
    js: 'function debounce(fn, ms) {\n  let timer;\n  return (...args) => {\n    clearTimeout(timer);\n    timer = setTimeout(() => fn(...args), ms);\n  };\n}\n\nfunction memoize(fn) {\n  const cache = new Map();\n  return (arg) => {\n    if (!cache.has(arg)) cache.set(arg, fn(arg));\n    return cache.get(arg);\n  };\n}\n',
  },
  'w4-boss-blight-of-bloat': {
    js: 'async function search(query) {\n  const res = await fetch("/api/plants?q=" + encodeURIComponent(query));\n  const plants = await res.json();\n  const list = document.querySelector("#results");\n  list.textContent = "";\n  for (const p of plants) {\n    const li = document.createElement("li");\n    li.textContent = p.name;\n    list.appendChild(li);\n  }\n}\n\nlet timer;\ndocument.querySelector("#q").addEventListener("input", (e) => {\n  clearTimeout(timer);\n  const value = e.target.value;\n  timer = setTimeout(() => search(value), 200);\n});\n',
  },
  'w4-a11y-design-systems': {
    html: '<button class="btn">Plant seed</button>\n<button class="btn" disabled>Harvest</button>\n<button class="btn icon" aria-label="Plant a seedling">🌱</button>',
    css: ':root {\n  --color-primary: #2ecc40;\n  --radius: 6px;\n}\n\n.btn {\n  background: var(--color-primary);\n  border-radius: var(--radius);\n}\n.btn:focus-visible { outline: 3px solid #01ff70; }\n.btn:disabled { opacity: 0.5; }\n',
  },
  'w4-final-null-sovereign': {
    html: '<header>\n  <nav>\n    <button id="menu-toggle" aria-expanded="false" aria-controls="menu">Menu</button>\n    <ul id="menu">\n      <li><a href="/">Home</a></li>\n      <li><a href="/worlds">Worlds</a></li>\n      <li><a href="/about">About</a></li>\n    </ul>\n  </nav>\n</header>\n<main>\n  <h1>The Web is restored</h1>\n  <section class="features">\n    <article>Fast</article>\n    <article>Accessible</article>\n    <article>Secure</article>\n  </section>\n  <form>\n    <label for="contact-email">Email</label>\n    <input id="contact-email" type="email" required>\n    <button type="submit">Contact</button>\n  </form>\n</main>\n<footer>Code Souls</footer>',
    css: ':root {\n  --accent: #b10dc9;\n}\n#menu { display: none; }\n#menu.open { display: block; }\nh1 { color: var(--accent); }\n.features { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; }\n@media (max-width: 700px) {\n  .features { grid-template-columns: 1fr; }\n}\n',
    js: 'const toggle = document.querySelector("#menu-toggle");\nconst menu = document.querySelector("#menu");\ntoggle.addEventListener("click", () => {\n  const open = toggle.getAttribute("aria-expanded") === "true";\n  toggle.setAttribute("aria-expanded", String(!open));\n  menu.classList.toggle("open", !open);\n});\n',
  },
};
