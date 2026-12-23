const { t, codeStage, boss } = require('../helpers');

const W = 'abyssal-depths';
const R = (gold, iq, diamonds = 0, items = []) => ({ gold, iq, diamonds, items });

const CARDS_HTML = `<div class="cards">
  <article class="card"><h3>Coral</h3><p>Colorful reefs.</p></article>
  <article class="card"><h3>Kelp</h3><p>Tall forests.</p></article>
  <article class="card"><h3>Trench</h3><p>The deepest dark.</p></article>
</div>`;

module.exports = [
  codeStage({
    slug: 'w2-html-structure', world: W, order: 1, difficulty: 2, tags: ['html'],
    title: 'The Skeleton of a Page',
    description: 'Every page in the drowned city needs a proper skeleton.',
    objectives: ['Write a complete HTML document', 'Use head, title and body', 'Nest elements correctly'],
    lesson: {
      sections: [
        { heading: 'A complete document', body: 'A real HTML file starts with a doctype, then <html> containing <head> (information about the page) and <body> (what is shown).', code: '<!DOCTYPE html>\n<html lang="en">\n  <head>\n    <meta charset="UTF-8">\n    <title>Abyssal Depths</title>\n  </head>\n  <body>\n    <h1>Welcome</h1>\n    <p>Dive in.</p>\n  </body>\n</html>' },
        { heading: 'Nesting', body: 'Elements live inside other elements. Close them in the reverse order you opened them: <p><strong>deep</strong></p> — never <p><strong>deep</p></strong>. The lang attribute on <html> helps screen readers pronounce text correctly.' },
      ],
      keyPoints: ['<!DOCTYPE html> → <html> → <head> + <body>', '<title> appears in the browser tab', 'Close tags in reverse order'],
    },
    challenge: {
      editors: ['html'],
      instructions: 'Write a full HTML document:\n• <html> with a lang attribute\n• a <head> containing a <title>\n• a <body> containing an <h1> and at least two <p> paragraphs',
      starter: { html: '<!DOCTYPE html>\n', css: '', js: '' },
      tests: [
        t.attr('lang', '<html> has a lang attribute', 'html', 'lang', '\\w'),
        t.el('title', '<head> contains a <title>', 'head title'),
        t.text('titletext', 'The title is not empty', 'title', '\\S'),
        t.el('h1', '<body> contains an <h1>', 'body h1'),
        t.el('ps', 'At least two paragraphs', 'body p', 2),
      ],
      hints: ['Start from the example in the lesson and adapt it.', 'lang goes on the <html> tag itself: <html lang="en">.'],
      parTimeSec: 360,
    },
    rewards: R(55, 2),
  }),

  codeStage({
    slug: 'w2-semantic-html', world: W, order: 2, difficulty: 2, tags: ['html', 'a11y'],
    title: 'Semantic HTML',
    description: 'Divs everywhere drowned this city. Give each part of the page its true name.',
    objectives: ['Use header, nav, main, article and footer', 'Understand why semantics matter'],
    lesson: {
      sections: [
        { heading: 'Meaningful tags', body: '<header> top of a page or section · <nav> main navigation links · <main> the unique main content (only one per page) · <article> self-contained content (a post, a card) · <section> a themed group · <aside> side content · <footer> bottom information.' },
        { heading: 'Why it matters', body: 'Screen readers let users jump straight to <nav> or <main>. Search engines understand your content better. And your teammates can read your code. A <div> means nothing — use it only for styling hooks.' , code: '<header>\n  <nav><a href="/">Home</a></nav>\n</header>\n<main>\n  <article><h2>Post</h2><p>...</p></article>\n</main>\n<footer>© 2026</footer>' },
      ],
      keyPoints: ['Prefer semantic tags over <div>', 'Exactly one <main> per page', '<nav> wraps navigation links'],
    },
    challenge: {
      editors: ['html'],
      instructions: 'Build a blog layout with semantic tags:\n• a <header> that contains a <nav> with at least 2 links\n• exactly one <main>\n• inside <main>, an <article> with an <h2> and a <p>\n• a <footer>',
      starter: { html: '<!-- Replace these divs with semantic elements -->\n<div class="top">\n  <div class="links"><a href="/">Home</a> <a href="/blog">Blog</a></div>\n</div>\n<div class="content">\n  <div class="post"><h2>Into the deep</h2><p>Today we dove...</p></div>\n</div>\n<div class="bottom">© Abyssal Depths</div>\n', css: '', js: '' },
      tests: [
        t.el('header', 'A <header> exists', 'header'),
        t.el('navlinks', 'The header has a <nav> with 2+ links', 'header nav a', 2),
        t.el('main', 'Exactly one <main>', 'main', 1, 1),
        t.el('article', '<main> contains an <article>', 'main article'),
        t.el('articleh2', 'The article has an <h2>', 'article h2'),
        t.el('footer', 'A <footer> exists', 'footer'),
      ],
      hints: ['Rename each <div>: the top one becomes <header>…', 'The links belong inside a <nav>, and the nav inside the header.'],
    },
    rewards: R(60, 2),
  }),

  codeStage({
    slug: 'w2-forms-and-inputs', world: W, order: 3, difficulty: 2, tags: ['html', 'a11y'],
    title: 'Accessible Forms',
    description: 'Messages from the surface can only reach those who can reply.',
    objectives: ['Connect labels to inputs', 'Choose correct input types', 'Use built-in validation'],
    lesson: {
      sections: [
        { heading: 'Labels', body: 'Every input needs a label. Connect them with for/id so clicking the label focuses the input and screen readers announce it.', code: '<label for="email">Email</label>\n<input id="email" name="email" type="email" required>' },
        { heading: 'Input types & validation', body: 'type="email", "number", "password", "date"… give the right keyboard on phones and free validation. required, minlength, maxlength and pattern block bad submissions before any JavaScript runs.' },
        { heading: 'Submitting', body: 'Wrap everything in a <form> and use <button type="submit">. Use <textarea> for long text.' },
      ],
      keyPoints: ['<label for="x"> + <input id="x">', 'Use semantic types like email', 'required gives free validation'],
    },
    challenge: {
      editors: ['html'],
      instructions: 'Build a contact form:\n• a <form>\n• a text input with id="name" and a <label for="name">\n• an email input (type="email") with id="email", a matching label and the required attribute\n• a <textarea> for the message, with a label\n• a submit <button type="submit">',
      starter: { html: '<form>\n  <!-- your fields -->\n</form>\n', css: '', js: '' },
      tests: [
        t.el('form', 'A <form> element', 'form'),
        t.el('namelabel', 'A label for the name field', 'label[for="name"]'),
        t.el('name', 'A text input with id="name"', 'input#name'),
        t.el('email', 'An email input with id="email"', 'input#email[type="email"]'),
        t.attr('req', 'The email input is required', 'input#email', 'required'),
        t.el('emaillabel', 'A label for the email field', 'label[for="email"]'),
        t.el('textarea', 'A <textarea> with an id that has a label', 'textarea[id]'),
        t.el('submit', 'A submit button', 'form button[type="submit"]'),
      ],
      hints: ['The label\'s for attribute must equal the input\'s id exactly.', 'The textarea needs its own id, and a label whose for matches it.'],
    },
    rewards: R(65, 2),
  }),

  boss({
    slug: 'w2-boss-siren-of-markup', world: W, order: 4, difficulty: 3, tags: ['html', 'a11y'],
    title: 'The Siren of Markup',
    description: 'Her song turns every element into a meaningless <div>.',
    objectives: ['Build a semantic, accessible profile card with a contact form'],
    lesson: { sections: [{ heading: 'Battle briefing', body: 'Build a profile card and a contact form. Each requirement you satisfy silences part of her song. Submitting with no new progress lets her strike.' }], keyPoints: [] },
    boss: {
      name: 'The Siren', title: 'Singer of Divs', sprite: '🧜', color: '#39CCCC', hp: 500, attack: 18,
      personality: 'Charming and deceptive, she wants every page to look fine and mean nothing.',
      intro: ['Shhh... why name things? A div is so... simple.', 'Come closer, little soul. Let my song wash your semantics away.'],
      taunts: ['Div, div, div... can you hear it?', 'Your structure dissolves in my song.'],
      defeatLine: 'My song... has meaning now...',
      victoryLine: 'Sink with the divs, darling.',
    },
    challenge: {
      editors: ['html'],
      instructions: 'Build a profile card and contact form:\n• an <article class="profile">\n• inside it: an <img> with a non-empty alt, an <h2> name, and a paragraph\n• a link whose href starts with mailto:\n• a <form> with a labelled email input (type="email", required)\n• a submit button',
      starter: { html: '<!-- Defeat the Siren -->\n', css: '', js: '' },
      tests: [
        t.el('card', '<article class="profile"> exists', 'article.profile'),
        t.attr('img', 'The profile image has meaningful alt text', 'article.profile img', 'alt', '\\S'),
        t.el('h2', 'The card has an <h2>', 'article.profile h2'),
        t.el('p', 'The card has a paragraph', 'article.profile p'),
        t.attr('mail', 'A mailto: contact link', 'a', 'href', '^mailto:'),
        t.el('email', 'A required email input', 'form input[type="email"][required]'),
        t.el('label', 'The email input has a label', 'form label[for]'),
        t.el('submit', 'A submit button', 'form button[type="submit"]'),
      ],
      hints: ['alt describes the image: alt="Portrait of Coralyn".', 'mailto links look like href="mailto:me@example.com".'],
    },
    rewards: R(140, 3, 4, ['greater-health-potion', 'hint-scroll']),
  }),

  codeStage({
    slug: 'w2-css-selectors', world: W, order: 5, difficulty: 2, tags: ['css'],
    title: 'CSS Selectors',
    description: 'Point your light at exactly the right element.',
    objectives: ['Use element, class and id selectors', 'Use descendant selectors', 'Style hover states'],
    lesson: {
      sections: [
        { heading: 'Selecting elements', body: 'p { } targets every paragraph · .card { } targets class="card" · #title { } targets id="title" · nav a { } targets links inside a nav (descendant) · a:hover { } targets a link under the mouse.' , code: '.card { background: navy; }\n#title { color: aqua; }\nnav a { text-decoration: none; }\nnav a:hover { color: gold; }' },
        { heading: 'Specificity', body: 'When rules conflict, the more specific selector wins: id > class > element. Keep specificity low — prefer classes.' },
      ],
      keyPoints: ['.class, #id, element, parent child', ':hover styles interaction', 'Classes are the workhorse of CSS'],
    },
    challenge: {
      editors: ['css'],
      instructions: 'The HTML is fixed — style it with CSS:\n• #title must have a color\n• .card must have a background (or background-color)\n• links inside the nav must have text-decoration: none\n• nav links must change color on :hover',
      starter: {
        html: '<h1 id="title">Reef Guide</h1>\n<nav><a href="#">Coral</a> <a href="#">Kelp</a></nav>\n<div class="card"><p>Bioluminescent life glows in the dark.</p></div>',
        css: '/* Write your selectors here */\n',
        js: '',
      },
      tests: [
        t.css('title', '#title has a color', '#title', 'color'),
        t.css('card', '.card has a background', '.card', 'background|background-color'),
        t.css('deco', 'nav links have text-decoration: none', 'nav a', 'text-decoration', '^none'),
        t.css('hover', 'nav links change color on hover', 'nav a', 'color', '', 'hover'),
      ],
      hints: ['An id selector starts with #, a class selector with a dot.', 'Hover styles: nav a:hover { color: ... }'],
      parTimeSec: 360,
    },
    rewards: R(65, 2),
  }),

  codeStage({
    slug: 'w2-flexbox', world: W, order: 6, difficulty: 3, tags: ['css'],
    title: 'Flexbox Currents',
    description: 'Align the drifting navigation bar with the currents of Flexbox.',
    objectives: ['Create a flex container', 'Distribute space with justify-content', 'Align items and add gaps'],
    lesson: {
      sections: [
        { heading: 'Flex containers', body: 'display: flex makes children line up in a row. justify-content distributes them along the row (flex-start, center, space-between…). align-items aligns them across (center, stretch…). gap adds space between items.', code: '.navbar {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n}\n.navbar ul { display: flex; gap: 1rem; list-style: none; }' },
        { heading: 'Direction', body: 'flex-direction: column stacks items vertically — essential for mobile layouts.' },
      ],
      keyPoints: ['display:flex on the parent', 'justify-content = main axis, align-items = cross axis', 'gap spaces items'],
    },
    challenge: {
      editors: ['css'],
      instructions: 'Build a flexbox navbar:\n• .navbar is a flex container\n• its logo and links are pushed apart (justify-content: space-between)\n• items are vertically centered (align-items: center)\n• .navbar ul is also flex, with a gap\n• remove the list bullets (list-style: none)',
      starter: {
        html: '<nav class="navbar">\n  <span class="logo">Abyss</span>\n  <ul>\n    <li><a href="#">Reefs</a></li>\n    <li><a href="#">Wrecks</a></li>\n    <li><a href="#">Trench</a></li>\n  </ul>\n</nav>',
        css: '.navbar {\n\n}\n',
        js: '',
      },
      tests: [
        t.css('flex', '.navbar uses display: flex', '.navbar', 'display', '^flex$'),
        t.css('between', 'space-between on .navbar', '.navbar', 'justify-content', 'space-between'),
        t.css('center', 'align-items: center on .navbar', '.navbar', 'align-items', 'center'),
        t.css('ulflex', '.navbar ul uses display: flex', '.navbar ul', 'display', '^flex$'),
        t.css('gap', '.navbar ul has a gap', '.navbar ul', 'gap', '\\d'),
        t.css('bullets', 'List bullets removed', '.navbar ul', 'list-style|list-style-type', 'none'),
      ],
      hints: ['Two flex containers: the nav itself and the ul inside it.', 'list-style: none goes on the ul.'],
    },
    rewards: R(70, 2),
  }),

  codeStage({
    slug: 'w2-css-grid', world: W, order: 7, difficulty: 3, tags: ['css'],
    title: 'The Grid of the Reef',
    description: 'Arrange the reef gallery in perfect rows and columns.',
    objectives: ['Create a grid container', 'Define columns with repeat() and fr', 'Space cells with gap'],
    lesson: {
      sections: [
        { heading: 'Two-dimensional layout', body: 'Flexbox handles one direction; Grid handles rows AND columns. Define the columns, and items flow into cells.', code: '.gallery {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n  gap: 16px;\n}' },
        { heading: 'fr and repeat', body: '1fr = one fraction of the free space. repeat(3, 1fr) means three equal columns. repeat(auto-fit, minmax(200px, 1fr)) creates as many columns as fit — responsive without media queries!' },
      ],
      keyPoints: ['display: grid + grid-template-columns', 'fr shares free space', 'repeat(auto-fit, minmax()) is responsive'],
    },
    challenge: {
      editors: ['css'],
      instructions: 'Lay out the gallery:\n• .gallery is a grid\n• it has columns defined with repeat(...) and fr units\n• cells have a gap\n• each .tile has padding',
      starter: {
        html: '<section class="gallery">\n  <div class="tile">🐠</div><div class="tile">🐙</div><div class="tile">🦀</div>\n  <div class="tile">🐚</div><div class="tile">🐡</div><div class="tile">🦑</div>\n</section>',
        css: '.gallery {\n\n}\n',
        js: '',
      },
      tests: [
        t.css('grid', '.gallery uses display: grid', '.gallery', 'display', '^grid$'),
        t.css('cols', 'Columns use repeat() with fr', '.gallery', 'grid-template-columns', 'repeat\\(.*fr'),
        t.css('gap', '.gallery has a gap', '.gallery', 'gap', '\\d'),
        t.css('pad', '.tile has padding', '.tile', 'padding', '\\d'),
      ],
      hints: ['grid-template-columns: repeat(3, 1fr);'],
      parTimeSec: 300,
    },
    rewards: R(70, 2),
  }),

  boss({
    slug: 'w2-boss-leviathan', world: W, order: 8, difficulty: 4, tags: ['css'],
    title: 'The Leviathan of Layouts',
    description: 'A colossal beast that collapses every layout it touches.',
    objectives: ['Combine Grid, Flexbox and a media query into a responsive card layout'],
    lesson: { sections: [{ heading: 'Battle briefing', body: 'Build a responsive layout: a flex header, a grid of cards, and a media query that switches the grid to one column on small screens.' }], keyPoints: [] },
    boss: {
      name: 'The Leviathan', title: 'Devourer of Layouts', sprite: '🐋', color: '#0074D9', hp: 700, attack: 22,
      personality: 'Slow, enormous and patient — it waits for your boxes to overflow.',
      intro: ['*The water trembles.*', 'Everything you build... I will overflow.', 'Show me a layout that survives every screen.'],
      taunts: ['Your columns crumble!', 'Overflow! OVERFLOW!'],
      defeatLine: 'The currents... are aligned...',
      victoryLine: 'Swallowed, like every fixed-width page.',
    },
    challenge: {
      editors: ['css'],
      instructions: 'Style the page:\n• header is a flex container with space-between\n• .cards is a grid with 3 columns (repeat + fr) and a gap\n• .card has padding and a border-radius\n• a @media (max-width: ...) rule makes .cards a single column (grid-template-columns: 1fr)',
      starter: { html: `<header><strong>Abyss Atlas</strong><a href="#">Dive</a></header>\n${CARDS_HTML}`, css: '/* Defeat the Leviathan */\n', js: '' },
      tests: [
        t.css('hflex', 'header uses flex', 'header', 'display', '^flex$'),
        t.css('hbetween', 'header uses space-between', 'header', 'justify-content', 'space-between'),
        t.css('grid', '.cards is a grid', '.cards', 'display', '^grid$'),
        t.css('cols', '.cards has 3 fr columns', '.cards', 'grid-template-columns', 'repeat\\(\\s*3\\s*,.*fr'),
        t.css('gap', '.cards has a gap', '.cards', 'gap', '\\d'),
        t.css('pad', '.card has padding', '.card', 'padding', '\\d'),
        t.css('radius', '.card has rounded corners', '.card', 'border-radius', '\\d'),
        t.media('mq', 'On small screens .cards becomes one column', 'max-width', '.cards', 'grid-template-columns', '^1fr$'),
      ],
      hints: ['Write the desktop layout first, then override it inside @media (max-width: 600px) { ... }.', 'Inside the media query: .cards { grid-template-columns: 1fr; }'],
    },
    rewards: R(170, 3, 4, ['time-crystal', 'health-potion']),
  }),

  codeStage({
    slug: 'w2-positioning-animation', world: W, order: 9, difficulty: 3, tags: ['css'],
    title: 'Positioning & Animation',
    description: 'Pin a glowing badge to a card and make the deep sea breathe.',
    objectives: ['Use relative/absolute positioning', 'Write @keyframes', 'Apply animation'],
    lesson: {
      sections: [
        { heading: 'Positioning', body: 'position: relative on a parent creates a reference box. position: absolute on a child places it relative to that parent using top/right/bottom/left.', code: '.card { position: relative; }\n.badge { position: absolute; top: 8px; right: 8px; }' },
        { heading: 'Keyframe animations', body: 'Define steps with @keyframes, then attach them with animation.', code: '@keyframes float {\n  from { transform: translateY(0); }\n  to { transform: translateY(-10px); }\n}\n.jelly { animation: float 2s ease-in-out infinite alternate; }' },
        { heading: 'Motion & accessibility', body: 'Some users get dizzy from motion. Respect @media (prefers-reduced-motion: reduce) by turning animations off.' },
      ],
      keyPoints: ['relative parent + absolute child', '@keyframes name { from {} to {} }', 'animation: name duration ...'],
    },
    challenge: {
      editors: ['css'],
      instructions: 'Style the card:\n• .card is position: relative\n• .badge is position: absolute with a top and a right value\n• define @keyframes named "glow" (or any name)\n• .jelly uses an animation',
      starter: {
        html: '<div class="card">\n  <span class="badge">NEW</span>\n  <p class="jelly">🪼</p>\n  <p>A jellyfish drifts by.</p>\n</div>',
        css: '/* position and animate */\n',
        js: '',
      },
      tests: [
        t.css('rel', '.card is position: relative', '.card', 'position', 'relative'),
        t.css('abs', '.badge is position: absolute', '.badge', 'position', 'absolute'),
        t.css('top', '.badge has a top offset', '.badge', 'top'),
        t.css('right', '.badge has a right offset', '.badge', 'right'),
        t.src('kf', '@keyframes are defined', 'css', '@keyframes\\s+[\\w-]+'),
        t.css('anim', '.jelly uses animation', '.jelly', 'animation|animation-name', '\\w'),
      ],
      hints: ['The badge needs its parent to be positioned.', 'animation: glow 2s infinite;'],
    },
    rewards: R(75, 2),
  }),

  codeStage({
    slug: 'w2-responsive-accessible', world: W, order: 10, difficulty: 3, tags: ['css', 'html', 'a11y'],
    title: 'Responsive & Accessible',
    description: 'A page that works for every screen — and every person.',
    objectives: ['Write mobile media queries', 'Make images responsive', 'Provide visible focus styles'],
    lesson: {
      sections: [
        { heading: 'Responsive images', body: 'img { max-width: 100%; height: auto; } stops images overflowing small screens.' },
        { heading: 'Media queries', body: '@media (max-width: 600px) { ... } applies rules only on narrow screens. Design mobile-first when you can.' },
        { heading: 'Focus & labels', body: 'Keyboard users navigate with Tab. Never remove focus outlines without replacing them: button:focus { outline: 3px solid gold; }. Icon-only buttons need aria-label so screen readers can name them.' , code: '<button class="icon" aria-label="Close menu">✕</button>' },
      ],
      keyPoints: ['img { max-width: 100% }', '@media (max-width: ...)', 'Visible :focus styles + aria-label on icon buttons'],
    },
    challenge: {
      editors: ['html', 'css'],
      instructions: 'Make the page responsive and accessible:\n• images: max-width: 100%\n• the icon button gets an aria-label (edit the HTML)\n• the image gets meaningful alt text (edit the HTML)\n• buttons get a visible style on :focus (outline)\n• a @media (max-width: ...) rule changes .layout flex-direction to column',
      starter: {
        html: '<div class="layout">\n  <img src="https://picsum.photos/400/200" alt="">\n  <div>\n    <h2>Sunken Library</h2>\n    <button class="icon">☰</button>\n  </div>\n</div>',
        css: '.layout { display: flex; gap: 1rem; }\n',
        js: '',
      },
      tests: [
        t.css('img', 'Images have max-width: 100%', 'img', 'max-width', '100%'),
        t.attr('alt', 'The image has meaningful alt text', 'img', 'alt', '\\S'),
        t.attr('aria', 'The icon button has an aria-label', 'button.icon', 'aria-label', '\\S'),
        t.css('focus', 'Buttons have a :focus outline', 'button', 'outline', '\\w', 'focus'),
        t.media('mq', '.layout stacks vertically on small screens', 'max-width', '.layout', 'flex-direction', 'column'),
      ],
      hints: ['The alt and aria-label fixes happen in the HTML tab.', 'button:focus { outline: 3px solid gold; }'],
    },
    rewards: R(80, 2),
  }),

  boss({
    slug: 'w2-final-abyssal-kraken', world: W, order: 11, difficulty: 4, tags: ['html', 'css', 'a11y'], isFinalBoss: true,
    title: 'The Abyssal Kraken',
    description: 'Its tentacles hold the whole drowned city. Build a landing page strong enough to break free.',
    objectives: ['Build a full responsive, accessible landing section from scratch'],
    lesson: { sections: [{ heading: 'Final trial', body: 'From an empty file, build a landing page: semantic structure, a flex navbar, a grid of features, accessible images and buttons, and a mobile layout.' }], keyPoints: [] },
    boss: {
      name: 'The Abyssal Kraken', title: 'Lord of the Drowned City', sprite: '🐙', color: '#7FDBFF', hp: 900, attack: 26,
      personality: 'Cold, intelligent and possessive. The city is its collection, and it does not share.',
      intro: ['Eight arms. Eight broken layouts. All mine.', 'You think one little soul can raise a city from the deep?', 'Build, then. I will be squeezing.'],
      taunts: ['Crushed in the depths!', 'Your layout cracks under pressure!'],
      defeatLine: 'The city... rises... to the sun...',
      victoryLine: 'Another treasure for the deep.',
    },
    challenge: {
      editors: ['html', 'css'],
      instructions: 'Build a landing page:\n• <header> containing a <nav> with 3+ links; the nav is display: flex\n• <main> with an <h1>\n• a .features section that is a CSS grid with a gap, containing 3+ <article> elements\n• an <img> with alt text\n• a call-to-action <button> with a :hover style\n• a @media (max-width: ...) rule that sets .features to one column\n• a <footer>',
      starter: { html: '<!-- The city rises here -->\n', css: '/* Break the Kraken\'s grip */\n', js: '' },
      tests: [
        t.el('navlinks', 'Header nav with 3+ links', 'header nav a', 3),
        t.css('navflex', 'The nav uses flexbox', 'header nav', 'display', '^flex$'),
        t.el('h1', '<main> contains an <h1>', 'main h1'),
        t.css('grid', '.features is a grid', '.features', 'display', '^grid$'),
        t.css('gap', '.features has a gap', '.features', 'gap', '\\d'),
        t.el('articles', '3+ feature articles', '.features article', 3),
        t.attr('alt', 'An image with alt text', 'img', 'alt', '\\S'),
        t.css('hover', 'The button has a :hover style', 'button', 'background|background-color|color', '', 'hover'),
        t.media('mq', 'Features collapse to one column on mobile', 'max-width', '.features', 'grid-template-columns', '^1fr$'),
        t.el('footer', 'A <footer>', 'footer'),
      ],
      hints: ['Write the HTML skeleton first, then style it piece by piece — every requirement is a separate strike.', 'button:hover { background: ... }'],
      parTimeSec: 900,
      timeLimitSec: 2700,
    },
    rewards: R(240, 5, 10, ['trident-of-tides', 'phoenix-feather']),
  }),
];
