/*
 * JS tests run in the browser sandbox. Available inside test code:
 *   doc            the sandbox document
 *   cs.$ / cs.$$   querySelector / querySelectorAll (array)
 *   cs.click(el)   cs.type(el, value)   cs.submit(form) -> true if NOT prevented
 *   cs.tick(ms)    cs.text(sel)        cs.expect(cond, message)
 *   cs.mockFetch((url) => ({ status, body }))
 *   cs.renderApp() (react runtime) renders the global App into #root
 * A test passes when it returns true; returning a string or throwing fails it with that message.
 */
const { t, codeStage, boss } = require('../helpers');

const W = 'scorched-sands';
const R = (gold, iq, diamonds = 0, items = []) => ({ gold, iq, diamonds, items });

module.exports = [
  codeStage({
    slug: 'w3-js-fundamentals', world: W, order: 1, difficulty: 2, tags: ['js'],
    title: 'JavaScript Fundamentals',
    description: 'Values, functions and arrays — the sand every script is made of.',
    objectives: ['Declare variables with const/let', 'Write functions that return values', 'Work with arrays and strings'],
    lesson: {
      sections: [
        { heading: 'Values & variables', body: 'const for values that never get reassigned, let for those that do. Types: numbers, strings, booleans, arrays, objects, null, undefined.', code: 'const name = "Sirocco";\nlet hp = 100;\nhp = hp - 10;' },
        { heading: 'Functions', body: 'A function takes inputs (parameters) and returns an output.', code: 'function double(n) {\n  return n * 2;\n}\nconst triple = (n) => n * 3;' },
        { heading: 'Arrays & strings', body: 'Arrays have powerful methods: map (transform), filter (keep some), reduce (combine). Strings have toUpperCase, slice, includes…', code: '[1, 2, 3].reduce((total, n) => total + n, 0); // 6\n"sand".toUpperCase(); // "SAND"' },
      ],
      keyPoints: ['const by default, let when reassigning', 'Functions return values with return', 'map / filter / reduce'],
    },
    challenge: {
      editors: ['js'],
      instructions: 'Write three functions:\n• sum(numbers) → the total of an array of numbers (0 for an empty array)\n• isEven(n) → true if n is even\n• capitalize(word) → the word with its first letter uppercase ("dune" → "Dune")',
      starter: { html: '<p>Open the tests to check your functions.</p>', css: '', js: 'function sum(numbers) {\n  // your code\n}\n\nfunction isEven(n) {\n  // your code\n}\n\nfunction capitalize(word) {\n  // your code\n}\n' },
      tests: [
        t.js('sum', 'sum([1, 2, 3]) returns 6', 'return sum([1, 2, 3]) === 6 || "sum([1,2,3]) returned " + sum([1, 2, 3]);'),
        t.js('sum0', 'sum([]) returns 0', 'return sum([]) === 0 || "sum([]) should be 0";'),
        t.js('even', 'isEven works for 4 and 7', 'return (isEven(4) === true && isEven(7) === false) || "isEven(4) should be true and isEven(7) false";'),
        t.js('cap', 'capitalize("dune") returns "Dune"', 'return capitalize("dune") === "Dune" || "got " + JSON.stringify(capitalize("dune"));'),
      ],
      hints: ['reduce((total, n) => total + n, 0) handles the empty array too.', 'n % 2 === 0 means even. For capitalize: word[0].toUpperCase() + word.slice(1).'],
      parTimeSec: 360,
    },
    rewards: R(80, 2),
  }),

  codeStage({
    slug: 'w3-dom-manipulation', world: W, order: 2, difficulty: 2, tags: ['js', 'dom'],
    title: 'Shaping the DOM',
    description: 'Reach into the page and rewrite it with your will.',
    objectives: ['Select elements', 'Change text and classes', 'Create elements from data'],
    lesson: {
      sections: [
        { heading: 'Selecting', body: 'document.querySelector(".x") returns the first match, querySelectorAll returns all of them.' },
        { heading: 'Changing', body: 'el.textContent = "..." replaces text safely. el.classList.add("active") adds a class.', code: 'const title = document.querySelector("#title");\ntitle.textContent = "The dunes awaken";\ntitle.classList.add("glow");' },
        { heading: 'Creating', body: 'document.createElement("li") makes an element; parent.appendChild(li) inserts it.', code: 'for (const item of ["water", "map"]) {\n  const li = document.createElement("li");\n  li.textContent = item;\n  list.appendChild(li);\n}' },
      ],
      keyPoints: ['querySelector / querySelectorAll', 'textContent and classList', 'createElement + appendChild'],
    },
    challenge: {
      editors: ['js'],
      instructions: 'Using JavaScript only:\n• change the text of #title to "The dunes awaken"\n• add the class "glow" to #title\n• for each item in the supplies array, add an <li> to #supplies',
      starter: {
        html: '<h1 id="title">Silent sands</h1>\n<ul id="supplies"></ul>',
        css: '.glow { color: orange; text-shadow: 0 0 8px gold; }',
        js: 'const supplies = ["Water", "Map", "Compass"];\n\n// your code\n',
      },
      tests: [
        t.js('text', '#title says "The dunes awaken"', 'return cs.text("#title") === "The dunes awaken" || "title is: " + cs.text("#title");'),
        t.js('class', '#title has the class glow', 'return cs.$("#title").classList.contains("glow");'),
        t.js('items', '#supplies has 3 items', 'return cs.$$("#supplies li").length === 3 || "found " + cs.$$("#supplies li").length + " items";'),
        t.js('order', 'The items match the array', 'return cs.$$("#supplies li").map((li) => li.textContent.trim()).join(",") === "Water,Map,Compass";'),
      ],
      hints: ['Start with const title = document.querySelector("#title");', 'Loop with for (const s of supplies) { ... }'],
      parTimeSec: 360,
    },
    rewards: R(85, 2),
  }),

  codeStage({
    slug: 'w3-events', world: W, order: 3, difficulty: 3, tags: ['js', 'dom'],
    title: 'Events: The Counter of Storms',
    description: 'React to every click like the wind reacts to the sun.',
    objectives: ['Listen to click events', 'Keep state in a variable', 'Update the DOM from state'],
    lesson: {
      sections: [
        { heading: 'Event listeners', body: 'addEventListener runs a function whenever something happens: click, input, submit, keydown…', code: 'button.addEventListener("click", () => {\n  count = count + 1;\n  display.textContent = count;\n});' },
        { heading: 'State → view', body: 'Keep the truth in a variable (state) and always update the DOM from it. This idea is the heart of React later.' },
      ],
      keyPoints: ['el.addEventListener("click", fn)', 'Store state in variables', 'Re-render the DOM from state'],
    },
    challenge: {
      editors: ['js'],
      instructions: 'Make the storm counter work:\n• #inc adds 1\n• #dec subtracts 1, but never below 0\n• #reset sets it back to 0\n• #count always shows the current number',
      starter: {
        html: '<p>Storms: <span id="count">0</span></p>\n<button id="dec">−</button>\n<button id="inc">+</button>\n<button id="reset">Reset</button>',
        css: 'button { padding: 6px 12px; margin: 4px; }',
        js: 'let count = 0;\n\n// your code\n',
      },
      tests: [
        t.js('inc', '+ increases the count', 'cs.click(cs.$("#reset")); cs.click(cs.$("#inc")); cs.click(cs.$("#inc")); return cs.text("#count") === "2" || "after reset, +, + the count shows " + cs.text("#count");'),
        t.js('dec', '− decreases the count', 'cs.click(cs.$("#reset")); cs.click(cs.$("#inc")); cs.click(cs.$("#dec")); return cs.text("#count") === "0" || "count shows " + cs.text("#count");'),
        t.js('floor', 'The count never goes below 0', 'cs.click(cs.$("#reset")); cs.click(cs.$("#dec")); return cs.text("#count") === "0" || "count went to " + cs.text("#count");'),
        t.js('reset', 'Reset goes back to 0', 'cs.click(cs.$("#inc")); cs.click(cs.$("#inc")); cs.click(cs.$("#reset")); return cs.text("#count") === "0";'),
      ],
      hints: ['Write one render() function that sets #count from count, and call it after every change.', 'Math.max(0, count - 1) prevents negatives.'],
      parTimeSec: 420,
    },
    rewards: R(90, 2),
  }),

  boss({
    slug: 'w3-boss-sandworm', world: W, order: 4, difficulty: 3, tags: ['js', 'dom'],
    title: 'The Sandworm of the DOM',
    description: 'It burrows through pages and eats every list item it finds.',
    objectives: ['Build an interactive task manager'],
    lesson: { sections: [{ heading: 'Battle briefing', body: 'Build a task manager. Each working feature wounds the Sandworm. Run the tests in the editor before striking — the behaviour tests run in your browser sandbox.' }], keyPoints: [] },
    boss: {
      name: 'The Sandworm', title: 'Devourer of Nodes', sprite: '🪱', color: '#FF851B', hp: 800, attack: 22,
      personality: 'Mindless and hungry, it devours anything that is not wired to an event.',
      intro: ['*The ground rumbles beneath you.*', 'GRRRRRRMMMM... (It wants your list items.)'],
      taunts: ['*CHOMP* — a task disappears!', 'The sand swallows your unhandled events!'],
      defeatLine: '*The worm sinks beneath the dunes, defeated.*',
      victoryLine: '*It burrows away with your tasks.*',
    },
    challenge: {
      editors: ['js'],
      instructions: 'Build a task manager:\n• clicking #add adds the text of #task as a new <li> in #tasks\n• the input is cleared after adding\n• empty or whitespace-only text is ignored\n• clicking a task toggles the class "done" on it',
      starter: {
        html: '<input id="task" placeholder="New task">\n<button id="add">Add</button>\n<ul id="tasks"></ul>',
        css: '.done { text-decoration: line-through; opacity: .6; } li { cursor: pointer; }',
        js: '// Defeat the Sandworm\n',
      },
      tests: [
        t.js('add', 'Adding a task creates an <li>', 'const before = cs.$$("#tasks li").length; cs.type(cs.$("#task"), "Find water"); cs.click(cs.$("#add")); const lis = cs.$$("#tasks li"); return (lis.length === before + 1 && lis[lis.length - 1].textContent.includes("Find water")) || "no new task with the typed text";'),
        t.js('clear', 'The input is cleared after adding', 'cs.type(cs.$("#task"), "Map dunes"); cs.click(cs.$("#add")); return cs.$("#task").value === "" || "input still contains: " + cs.$("#task").value;'),
        t.js('empty', 'Empty tasks are ignored', 'const before = cs.$$("#tasks li").length; cs.type(cs.$("#task"), "   "); cs.click(cs.$("#add")); return cs.$$("#tasks li").length === before || "an empty task was added";'),
        t.js('toggle', 'Clicking a task toggles "done"', 'cs.type(cs.$("#task"), "Rest"); cs.click(cs.$("#add")); const li = cs.$$("#tasks li").pop(); cs.click(li); const on = li.classList.contains("done"); cs.click(li); return (on && !li.classList.contains("done")) || "clicking should toggle the done class";'),
      ],
      hints: ['Use input.value.trim() to read and check the text.', 'Attach the click listener to each new <li> when you create it, and use classList.toggle("done").'],
    },
    rewards: R(200, 3, 5, ['midas-charm', 'health-potion']),
  }),

  codeStage({
    slug: 'w3-async-promises', world: W, order: 5, difficulty: 3, tags: ['js', 'async'],
    title: 'Promises of the Mirage',
    description: 'Some answers take time. Learn to wait without freezing.',
    objectives: ['Understand asynchronous code', 'Create and consume promises', 'Use async/await with try/catch'],
    lesson: {
      sections: [
        { heading: 'Why async?', body: 'Network requests and timers take time. JavaScript does not block while waiting — it continues and comes back when the result is ready. A Promise represents that future value.' },
        { heading: 'async / await', body: 'await pauses an async function until a promise settles. Wrap it in try/catch to handle failures.', code: 'function wait(ms) {\n  return new Promise((resolve) => setTimeout(resolve, ms));\n}\n\nasync function load() {\n  try {\n    const data = await getSomething();\n    return data;\n  } catch (err) {\n    return null;\n  }\n}' },
      ],
      keyPoints: ['A Promise is a future value', 'await only works inside async functions', 'try/catch handles rejected promises'],
    },
    challenge: {
      editors: ['js'],
      instructions: 'A function fakeApi(id) exists at test time. It returns a promise resolving to { name } — or rejecting for unknown ids.\n• wait(ms) returns a promise that resolves after ms milliseconds\n• getName(id) returns (a promise of) the name from fakeApi(id)\n• getName returns "Unknown" if fakeApi rejects',
      starter: { html: '', css: '', js: 'function wait(ms) {\n  // return a Promise\n}\n\nasync function getName(id) {\n  // use await fakeApi(id)\n}\n' },
      tests: [
        t.js('wait', 'wait(30) resolves after ~30ms', 'const p = wait(30); if (!p || typeof p.then !== "function") return "wait must return a Promise"; const start = Date.now(); await p; return Date.now() - start >= 25 || "resolved too early";'),
        t.js('name', 'getName(1) resolves to "Sirocco"', 'window.fakeApi = (id) => id === 1 ? Promise.resolve({ name: "Sirocco" }) : Promise.reject(new Error("404")); const n = await getName(1); return n === "Sirocco" || "got " + JSON.stringify(n);'),
        t.js('err', 'getName(99) resolves to "Unknown"', 'window.fakeApi = (id) => id === 1 ? Promise.resolve({ name: "Sirocco" }) : Promise.reject(new Error("404")); try { const n = await getName(99); return n === "Unknown" || "got " + JSON.stringify(n); } catch (e) { return "getName threw instead of returning Unknown"; }'),
      ],
      hints: ['new Promise((resolve) => setTimeout(resolve, ms))', 'const user = await fakeApi(id); return user.name; — inside try, with return "Unknown" in catch.'],
      parTimeSec: 420,
    },
    rewards: R(95, 2),
  }),

  codeStage({
    slug: 'w3-fetch-api', world: W, order: 6, difficulty: 3, tags: ['js', 'async', 'api'],
    title: 'Calling the Oasis API',
    description: 'Fetch data from a server and draw it on the page.',
    objectives: ['Use fetch()', 'Parse JSON responses', 'Render a list from data'],
    lesson: {
      sections: [
        { heading: 'fetch', body: 'fetch(url) sends an HTTP request and returns a promise of a Response. response.json() parses the body. Always check response.ok — fetch does not reject on 404 or 500!', code: 'async function loadPosts() {\n  const res = await fetch("/api/posts");\n  if (!res.ok) throw new Error("HTTP " + res.status);\n  const posts = await res.json();\n  return posts;\n}' },
        { heading: 'Rendering data', body: 'Map the data to elements. Use textContent, never innerHTML, for data you did not write yourself — it prevents XSS attacks.' },
      ],
      keyPoints: ['await fetch(url) then await res.json()', 'Check res.ok', 'Render with textContent'],
    },
    challenge: {
      editors: ['js'],
      instructions: 'Write async function loadOases():\n• fetch "/api/oases" (it returns an array of { name })\n• render one <li> per oasis into #oases (replace previous content)\n• return the array',
      starter: { html: '<h2>Oases</h2>\n<ul id="oases"></ul>', css: '', js: 'async function loadOases() {\n  // fetch, render, return\n}\n' },
      tests: [
        t.js('fetch', 'loadOases fetches /api/oases', 'let called = ""; cs.mockFetch((url) => { called = url; return { status: 200, body: [{ name: "Siwa" }, { name: "Huacachina" }] }; }); await loadOases(); return called.endsWith("/api/oases") || "fetched: " + called;'),
        t.js('render', 'One <li> per oasis', 'cs.mockFetch(() => ({ status: 200, body: [{ name: "Siwa" }, { name: "Huacachina" }] })); await loadOases(); const names = cs.$$("#oases li").map((li) => li.textContent.trim()); return names.join(",") === "Siwa,Huacachina" || "rendered: " + names.join(",");'),
        t.js('replace', 'Calling twice does not duplicate items', 'cs.mockFetch(() => ({ status: 200, body: [{ name: "Siwa" }] })); await loadOases(); await loadOases(); return cs.$$("#oases li").length === 1 || "found " + cs.$$("#oases li").length + " items";'),
        t.js('ret', 'It returns the data', 'cs.mockFetch(() => ({ status: 200, body: [{ name: "Siwa" }] })); const r = await loadOases(); return Array.isArray(r) && r[0].name === "Siwa";'),
      ],
      hints: ['Clear the list first: list.textContent = "";', 'for (const o of oases) { const li = document.createElement("li"); li.textContent = o.name; ... }'],
    },
    rewards: R(100, 2),
  }),

  codeStage({
    slug: 'w3-form-validation', world: W, order: 7, difficulty: 3, tags: ['js', 'dom'],
    title: 'Guarding the Gate: Form Validation',
    description: 'Never trust what travellers write at the gate.',
    objectives: ['Handle submit events', 'Prevent default submission', 'Show helpful error messages'],
    lesson: {
      sections: [
        { heading: 'Intercepting submit', body: 'Listen to the form\'s submit event, call event.preventDefault() to stop the page reload, then validate.', code: 'form.addEventListener("submit", (event) => {\n  event.preventDefault();\n  if (!email.value.includes("@")) {\n    error.textContent = "Please enter a valid email";\n    return;\n  }\n  error.textContent = "";\n});' },
        { heading: 'Client vs server validation', body: 'Client-side validation is for user experience. The server must ALWAYS validate again — anyone can bypass your JavaScript.' },
      ],
      keyPoints: ['form submit event + preventDefault()', 'Show errors next to the field', 'Always re-validate on the server'],
    },
    challenge: {
      editors: ['js'],
      instructions: 'Validate the form on submit:\n• always prevent the default submission\n• if #email does not contain "@", show "Invalid email" in #error\n• if #password is shorter than 8 characters, show "Password too short" in #error\n• if both are valid, empty #error and show "Welcome!" in #result',
      starter: {
        html: '<form id="signup">\n  <input id="email" placeholder="email">\n  <input id="password" type="password" placeholder="password">\n  <button type="submit">Join</button>\n</form>\n<p id="error" style="color:red"></p>\n<p id="result"></p>',
        css: '',
        js: '// validate here\n',
      },
      tests: [
        t.js('prevent', 'Submission is prevented', 'cs.type(cs.$("#email"), "a@b.c"); cs.type(cs.$("#password"), "longenough"); const notPrevented = cs.submit(cs.$("#signup")); return !notPrevented || "call event.preventDefault()";'),
        t.js('email', 'Invalid email shows "Invalid email"', 'cs.type(cs.$("#email"), "nope"); cs.type(cs.$("#password"), "longenough"); cs.submit(cs.$("#signup")); return /invalid email/i.test(cs.text("#error")) || "#error shows: " + cs.text("#error");'),
        t.js('pass', 'Short password shows "Password too short"', 'cs.type(cs.$("#email"), "a@b.c"); cs.type(cs.$("#password"), "123"); cs.submit(cs.$("#signup")); return /password too short/i.test(cs.text("#error")) || "#error shows: " + cs.text("#error");'),
        t.js('ok', 'Valid input shows "Welcome!" and clears errors', 'cs.type(cs.$("#email"), "a@b.c"); cs.type(cs.$("#password"), "longenough"); cs.submit(cs.$("#signup")); return (cs.text("#error") === "" && /welcome/i.test(cs.text("#result"))) || "error: " + cs.text("#error") + " / result: " + cs.text("#result");'),
      ],
      hints: ['Read values inside the submit handler, not outside it.', 'Check the email first and return early on error.'],
    },
    rewards: R(105, 2),
  }),

  boss({
    slug: 'w3-boss-djinn-of-async', world: W, order: 8, difficulty: 4, tags: ['js', 'async', 'api'],
    title: 'The Djinn of Async',
    description: 'Grants wishes... eventually. Maybe. If nothing fails.',
    objectives: ['Fetch data with loading and error states'],
    lesson: { sections: [{ heading: 'Battle briefing', body: 'Build a robust data loader: loading state, rendering, and graceful errors. Real apps fail — handle it.' }], keyPoints: [] },
    boss: {
      name: 'The Djinn', title: 'Keeper of Unresolved Promises', sprite: '🧞', color: '#F4D03F', hp: 900, attack: 26,
      personality: 'Playful and treacherous. Its promises always resolve — just never how you expect.',
      intro: ['Three wishes? Ha! I grant only promises.', 'Some resolve. Some reject. Can you handle both, little soul?'],
      taunts: ['Unhandled rejection! Delicious!', 'Your UI is still loading... forever!'],
      defeatLine: 'All my promises... settled...',
      victoryLine: 'Pending... pending... pending...',
    },
    challenge: {
      editors: ['js'],
      instructions: 'Write async function loadCaravan():\n• while loading, #status shows "Loading..."\n• fetch "/api/caravan" → array of { name, camels }\n• render "<name> (<camels>)" per item as <li> in #list, e.g. "Amir (3)"\n• on success, #status becomes empty\n• if the response is not ok (e.g. 500), #status shows "Error" and #list is empty',
      starter: { html: '<p id="status"></p>\n<ul id="list"></ul>', css: '', js: 'async function loadCaravan() {\n\n}\n' },
      tests: [
        t.js('loading', 'Shows "Loading..." while waiting', 'let release; cs.mockFetch(() => new Promise((r) => { release = r; })); const p = loadCaravan(); await cs.tick(10); const shown = cs.text("#status"); release({ status: 200, body: [] }); await p; return /loading/i.test(shown) || "status while loading: " + shown;'),
        t.js('render', 'Renders "Amir (3)" style items', 'cs.mockFetch(() => ({ status: 200, body: [{ name: "Amir", camels: 3 }, { name: "Lina", camels: 5 }] })); await loadCaravan(); const items = cs.$$("#list li").map((li) => li.textContent.trim()); return items.join("|") === "Amir (3)|Lina (5)" || "rendered: " + items.join("|");'),
        t.js('clear', 'Status is cleared after success', 'cs.mockFetch(() => ({ status: 200, body: [{ name: "A", camels: 1 }] })); await loadCaravan(); return cs.text("#status") === "" || "status: " + cs.text("#status");'),
        t.js('error', 'HTTP 500 shows "Error" and an empty list', 'cs.mockFetch(() => ({ status: 500, body: { message: "boom" } })); await loadCaravan(); return (/error/i.test(cs.text("#status")) && cs.$$("#list li").length === 0) || "status: " + cs.text("#status") + ", items: " + cs.$$("#list li").length;'),
      ],
      hints: ['Set the status BEFORE awaiting fetch.', 'Check res.ok; when it is false, clear the list and set the error.'],
    },
    rewards: R(240, 3, 5, ['sage-elixir', 'time-crystal']),
  }),

  codeStage({
    slug: 'w3-react-components', world: W, order: 9, difficulty: 3, tags: ['react'],
    title: 'React: Components & Props',
    description: 'Build interfaces from small, reusable pieces.',
    objectives: ['Write function components', 'Pass data with props', 'Render lists with map and key'],
    lesson: {
      sections: [
        { heading: 'Components', body: 'A React component is a function that returns JSX — HTML-like syntax inside JavaScript. Component names start with a capital letter.', code: 'function Greeting({ name }) {\n  return <p className="greeting">Hello, {name}!</p>;\n}' },
        { heading: 'Props & lists', body: 'Props are the inputs of a component. Render lists with map and give each element a unique key.', code: 'function App() {\n  const names = ["Ember", "Coralyn"];\n  return <div>{names.map((n) => <Greeting key={n} name={n} />)}</div>;\n}' },
        { heading: 'Routing & structure', body: 'Real apps split screens into route components (with Next.js or React Router). Each route is just another component — the same ideas scale up.' },
      ],
      keyPoints: ['Components = functions returning JSX', 'Props flow from parent to child', 'map + key for lists'],
    },
    challenge: {
      editors: ['js'],
      runtime: 'react',
      instructions: 'Using React (JSX is supported):\n• write a component Card({ title, children }) that renders an <article class="card"> with an <h3> title and the children\n• write App() that renders a Card for each guide in the guides array, with the guide\'s role as children',
      starter: {
        html: '',
        css: '.card { border: 2px solid #f4d03f; padding: 8px; margin: 6px; }',
        js: 'const guides = [\n  { name: "Ember", role: "Packet Spirit" },\n  { name: "Coralyn", role: "Markup Oracle" },\n  { name: "Sirocco", role: "Script Nomad" },\n];\n\nfunction Card({ title, children }) {\n  // return JSX\n}\n\nfunction App() {\n  // render a Card per guide\n}\n',
      },
      tests: [
        t.js('cards', 'App renders 3 .card articles', 'cs.renderApp(); return cs.$$("article.card").length === 3 || "found " + cs.$$("article.card").length + " cards";'),
        t.js('titles', 'Each card has the guide name in an <h3>', 'cs.renderApp(); return cs.$$("article.card h3").map((h) => h.textContent.trim()).join(",") === "Ember,Coralyn,Sirocco";'),
        t.js('children', 'Each card shows the role (children)', 'cs.renderApp(); return cs.$$("article.card")[1].textContent.includes("Markup Oracle") || "children are not rendered";'),
        t.src('map', 'Uses .map() to render the list', 'js', '\\.map\\('),
        t.src('key', 'List items have a key prop', 'js', 'key='),
      ],
      hints: ['In JSX use className, not class.', '{guides.map((g) => <Card key={g.name} title={g.name}>{g.role}</Card>)}'],
    },
    rewards: R(110, 2),
  }),

  codeStage({
    slug: 'w3-react-state-hooks', world: W, order: 10, difficulty: 4, tags: ['react'],
    title: 'React: State & Hooks',
    description: 'Give your components memory.',
    objectives: ['Use useState', 'Handle input events in React', 'Derive values from state (and know when to memoize)'],
    lesson: {
      sections: [
        { heading: 'useState', body: 'useState returns the current value and a setter. Calling the setter re-renders the component.', code: 'const [count, setCount] = React.useState(0);\n<button onClick={() => setCount(count + 1)}>{count}</button>' },
        { heading: 'Controlled inputs', body: 'Keep input text in state: value={text} onChange={(e) => setText(e.target.value)}. Derive filtered lists from state instead of storing them twice.' },
        { heading: 'Performance', body: 'Every state change re-renders. For expensive derived values use React.useMemo, and React.memo for components that render the same output for the same props. Measure first — do not optimise blindly.' },
      ],
      keyPoints: ['const [x, setX] = React.useState(initial)', 'Controlled inputs: value + onChange', 'Derive, do not duplicate, state'],
    },
    challenge: {
      editors: ['js'],
      runtime: 'react',
      instructions: 'Build App() with React state:\n• an <input id="filter"> that filters the spells list (case-insensitive, by name)\n• a <ul> with one <li> per visible spell\n• a <p id="count"> showing "<n> spells"\n• a <button id="clear"> that empties the filter',
      starter: {
        html: '',
        css: '',
        js: 'const spells = ["Fireball", "Frost Nova", "Sandstorm", "Mirage", "Firewall"];\n\nfunction App() {\n  // const [query, setQuery] = React.useState("");\n}\n',
      },
      tests: [
        t.js('all', 'Shows all 5 spells initially', 'cs.renderApp(); return cs.$$("li").length === 5 || "found " + cs.$$("li").length;'),
        t.js('filter', 'Typing "fire" shows 2 spells', 'cs.renderApp(); cs.type(cs.$("#filter"), "fire"); await cs.tick(20); return cs.$$("li").length === 2 || "found " + cs.$$("li").length;'),
        t.js('count', '#count shows the number of results', 'cs.renderApp(); cs.type(cs.$("#filter"), "m"); await cs.tick(20); return /^2 spells$/i.test(cs.text("#count")) || "count shows: " + cs.text("#count");'),
        t.js('clear', 'Clear empties the filter', 'cs.renderApp(); cs.type(cs.$("#filter"), "frost"); await cs.tick(20); cs.click(cs.$("#clear")); await cs.tick(20); return (cs.$("#filter").value === "" && cs.$$("li").length === 5) || "filter not cleared";'),
        t.src('state', 'Uses the useState hook', 'js', 'useState\\('),
      ],
      hints: ['const visible = spells.filter((s) => s.toLowerCase().includes(query.toLowerCase()));', 'The input must be controlled: value={query}.'],
    },
    rewards: R(115, 2),
  }),

  boss({
    slug: 'w3-final-sun-pharaoh', world: W, order: 11, difficulty: 5, tags: ['react'], isFinalBoss: true,
    title: 'The Sun Pharaoh',
    description: 'Ruler of a frozen interface. Make it respond, and his reign ends.',
    objectives: ['Build an interactive React inventory dashboard'],
    lesson: { sections: [{ heading: 'Final trial', body: 'Build a React dashboard with components, props, state and derived data. Each working feature cracks the Pharaoh\'s golden mask.' }], keyPoints: [] },
    boss: {
      name: 'The Sun Pharaoh', title: 'Tyrant of the Frozen UI', sprite: '🏺', color: '#FFDC00', hp: 1100, attack: 30,
      personality: 'Proud and unmoving. He believes interfaces should be admired, never touched.',
      intro: ['Kneel before the eternal, unchanging interface.', 'Buttons that do nothing. Lists that never update. Perfection.', 'You wish to bring it to life? Then you will burn in my sun.'],
      taunts: ['Frozen! Like your state!', 'The sun melts your components!'],
      defeatLine: 'It... moves... the interface lives...',
      victoryLine: 'Static. Eternal. Mine.',
    },
    challenge: {
      editors: ['js'],
      runtime: 'react',
      instructions: 'Build App():\n• render each relic as an <li class="relic"> showing its name\n• a <button class="take"> inside each relic adds it to the bag\n• <p id="bag"> shows "Bag: <n>" (number of relics taken)\n• a <p id="weight"> shows "Weight: <total>" (sum of taken relic weights)\n• a relic cannot be taken twice (disable its button once taken)\n• write at least one extra component besides App',
      starter: {
        html: '',
        css: '.relic { margin: 4px 0; }',
        js: 'const relics = [\n  { id: 1, name: "Golden Scarab", weight: 2 },\n  { id: 2, name: "Sun Disk", weight: 5 },\n  { id: 3, name: "Sand Clock", weight: 3 },\n];\n\nfunction App() {\n\n}\n',
      },
      tests: [
        t.js('list', 'Renders 3 relics', 'cs.renderApp(); return cs.$$("li.relic").length === 3 || "found " + cs.$$("li.relic").length;'),
        t.js('bag0', 'Bag starts at 0', 'cs.renderApp(); return /bag:\\s*0/i.test(cs.text("#bag")) || "bag shows: " + cs.text("#bag");'),
        t.js('take', 'Taking a relic updates the bag count', 'cs.renderApp(); cs.click(cs.$$("button.take")[0]); await cs.tick(20); return /bag:\\s*1/i.test(cs.text("#bag")) || "bag shows: " + cs.text("#bag");'),
        t.js('weight', 'Weight is the sum of taken relics', 'cs.renderApp(); cs.click(cs.$$("button.take")[1]); await cs.tick(20); cs.click(cs.$$("button.take")[2]); await cs.tick(20); return /weight:\\s*8/i.test(cs.text("#weight")) || "weight shows: " + cs.text("#weight");'),
        t.js('once', 'A relic cannot be taken twice', 'cs.renderApp(); const b = cs.$$("button.take")[0]; cs.click(b); await cs.tick(20); cs.click(cs.$$("button.take")[0]); await cs.tick(20); return (cs.$$("button.take")[0].disabled && /bag:\\s*1/i.test(cs.text("#bag"))) || "the button should be disabled and the bag stay at 1";'),
        t.src('component', 'Uses at least one extra component', 'js', 'function\\s+(?!App\\b)[A-Z]\\w*\\s*\\(|const\\s+(?!App\\b)[A-Z]\\w*\\s*=\\s*\\('),
        t.src('state', 'Uses useState', 'js', 'useState\\('),
      ],
      hints: ['Keep the taken relic ids in state: const [taken, setTaken] = React.useState([]);', 'Derive weight with relics.filter((r) => taken.includes(r.id)).reduce(...)'],
      timeLimitSec: 2700,
    },
    rewards: R(320, 5, 12, ['sunforged-mail', 'phoenix-feather']),
  }),
];
