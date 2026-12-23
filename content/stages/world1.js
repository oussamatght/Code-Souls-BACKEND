const { t, q, quizStage, codeStage, boss } = require('../helpers');

const W = 'inferno-gate';
const R = (gold, iq, diamonds = 0, items = []) => ({ gold, iq, diamonds, items });

module.exports = [
  quizStage({
    slug: 'w1-how-the-internet-works', world: W, order: 1, difficulty: 1, tags: ['internet'],
    title: 'How the Internet Works',
    description: 'Follow a single packet from your laptop to the other side of the world.',
    objectives: ['Explain what the Internet physically is', 'Describe packets and routers', 'Know what an IP address is for'],
    lesson: {
      sections: [
        { heading: 'A network of networks', body: 'The Internet is millions of networks connected together: home Wi-Fi, mobile networks, company networks and huge backbone cables under the oceans. No single computer "is" the Internet — it is the agreement (protocols) that lets them talk.' },
        { heading: 'Packets and routers', body: 'Data is cut into small pieces called packets. Each packet carries the destination address and travels independently. Routers read that address and forward the packet one hop closer. At the destination, the packets are reassembled in order (TCP makes sure nothing is missing).' },
        { heading: 'IP addresses', body: 'Every device on the Internet needs an address so packets can find it: an IP address such as 142.250.74.46 (IPv4) or 2a00:1450:4007::200e (IPv6). IPv6 exists because the 4.3 billion IPv4 addresses ran out.' },
      ],
      keyPoints: ['The Internet = networks connected by shared protocols', 'Data travels as packets, forwarded by routers', 'IP addresses identify devices; TCP guarantees complete, ordered delivery'],
    },
    challenge: {
      quiz: [
        q('What is the Internet, physically?', ['A single giant server owned by Google', 'Many networks connected together using shared protocols', 'The Wi-Fi in your house', 'A program installed in your browser'], 1, 'It is a network of networks that agree on protocols like IP and TCP.'),
        q('How does data travel across the Internet?', ['As one big file sent in one piece', 'As small packets that can take different routes', 'Through e-mail only', 'Through radio waves only'], 1, 'Data is split into packets that are routed independently and reassembled.'),
        q('What does a router do?', ['Stores websites', 'Forwards packets towards their destination', 'Draws web pages on screen', 'Encrypts passwords'], 1, 'Routers read the destination address of each packet and forward it a hop closer.'),
        q('Why was IPv6 created?', ['IPv4 was too fast', 'The IPv4 address space ran out', 'To replace HTML', 'To make Wi-Fi wireless'], 1, 'IPv4 only has ~4.3 billion addresses; IPv6 has vastly more.'),
      ],
      hints: ['Think about what "inter-net" means: between networks.', 'Big files are never sent in one piece — they are split up.'],
    },
    rewards: R(30, 1),
  }),

  quizStage({
    slug: 'w1-how-websites-work', world: W, order: 2, difficulty: 1, tags: ['internet'],
    title: 'How Websites Work',
    description: 'What really happens between typing a URL and seeing a page?',
    objectives: ['Read the parts of a URL', 'List the steps of loading a page', 'Know the three languages of the web'],
    lesson: {
      sections: [
        { heading: 'Anatomy of a URL', body: 'https://shop.example.com:443/products/42?color=red#reviews\n• https — the protocol\n• shop.example.com — the domain (shop is a subdomain)\n• 443 — the port (usually hidden)\n• /products/42 — the path\n• ?color=red — the query string\n• #reviews — the fragment (stays in the browser)' },
        { heading: 'Loading a page, step by step', body: '1. The browser looks up the domain\'s IP address (DNS).\n2. It opens a connection to that server (TCP, plus TLS for HTTPS).\n3. It sends an HTTP request: GET /products/42.\n4. The server replies with HTML.\n5. The browser reads the HTML and requests the CSS, JavaScript and images it references.\n6. It renders the page.' },
        { heading: 'HTML, CSS, JavaScript', body: 'HTML is the structure (headings, paragraphs, links). CSS is the presentation (colors, layout). JavaScript is the behaviour (reacting to clicks, loading data). Every website you visit is built from these three.' },
      ],
      keyPoints: ['A URL = protocol + domain + path (+ query, fragment)', 'DNS → connection → request → response → render', 'HTML structures, CSS styles, JavaScript adds behaviour'],
    },
    challenge: {
      quiz: [
        q('In https://blog.example.com/posts?page=2, what is "/posts"?', ['The domain', 'The path', 'The protocol', 'The query string'], 1, 'The path tells the server which resource you want.'),
        q('What usually happens FIRST when you type a URL and press Enter?', ['The page is rendered', 'The browser finds the IP address of the domain', 'JavaScript runs', 'The CSS is downloaded'], 1, 'Without the IP address (from DNS), the browser cannot connect at all.'),
        q('Which language describes the STRUCTURE of a page?', ['CSS', 'JavaScript', 'HTML', 'SQL'], 2, 'HTML marks up structure: headings, paragraphs, lists, links.'),
        q('After receiving the HTML, the browser…', ['Is finished', 'Requests the CSS, JS and images the HTML refers to', 'Deletes the HTML', 'Sends the HTML back'], 1, 'The HTML references other files, which the browser then fetches.'),
      ],
      hints: ['Split the URL at every "/", "?" and "#".', 'A browser cannot talk to a name — it needs a number.'],
    },
    rewards: R(30, 1),
  }),

  quizStage({
    slug: 'w1-clients-and-servers', world: W, order: 3, difficulty: 1, tags: ['internet'],
    title: 'Clients & Servers',
    description: 'Every conversation on the web has someone asking and someone answering.',
    objectives: ['Distinguish client and server', 'Understand request/response', 'Know what an API is'],
    lesson: {
      sections: [
        { heading: 'Who asks, who answers', body: 'A client is the program that makes a request — usually your browser or a mobile app. A server is a program, running on a computer somewhere, that waits for requests and sends responses. The same machine can be both.' },
        { heading: 'Request / response', body: 'The web is built on a simple pattern: the client sends a request, the server sends exactly one response. Servers never "push" a normal web page to you uninvited — the client always starts the conversation.' },
        { heading: 'APIs', body: 'Not every response is a web page. An API (Application Programming Interface) is a set of URLs that return data (often JSON) for programs to use. When a weather app shows the temperature, it called a weather API.' },
      ],
      keyPoints: ['Client = asks, server = answers', 'One request → one response', 'APIs return data (usually JSON) for programs'],
    },
    challenge: {
      quiz: [
        q('Your browser loading a page is acting as the…', ['Server', 'Client', 'Router', 'Database'], 1, 'The browser initiates the request, so it is the client.'),
        q('Who starts a normal HTTP exchange?', ['The server', 'The client', 'The router', 'Whoever is faster'], 1, 'In HTTP the client always sends the request first.'),
        q('What does an API usually return?', ['Images only', 'Data such as JSON, for programs to use', 'A full operating system', 'Nothing'], 1, 'APIs typically return structured data like JSON.'),
        q('Can one computer run both a client and a server?', ['No, never', 'Yes — e.g. your laptop running a local dev server', 'Only on weekends', 'Only if it has two screens'], 1, 'Developers do this all the time with localhost.'),
      ],
      hints: ['The one who asks is the client.'],
    },
    rewards: R(35, 1),
  }),

  boss({
    slug: 'w1-boss-packet-wraith', world: W, order: 4, difficulty: 2, tags: ['internet'],
    title: 'The Packet Wraith',
    description: 'A lost packet, twisted by corruption, that forgot where it was going.',
    objectives: ['Prove you understand packets, URLs and the client/server model'],
    lesson: { sections: [{ heading: 'Battle briefing', body: 'Every correct answer is a strike. Wrong strikes let the Wraith hit back. Answer everything correctly to banish it.' }], keyPoints: [] },
    boss: {
      name: 'The Packet Wraith', title: 'Lost Courier of the Gate', sprite: '👻', color: '#FF851B', hp: 300, attack: 15,
      personality: 'Restless and confused, it mutters fragments of addresses it can no longer reach.',
      intro: ['Where... where was I going? 142... 250... the numbers burn!', 'You! You know the routes. Prove it, or be lost with me forever!'],
      taunts: ['Dropped! Like a packet with no route!', 'Your answer timed out...'],
      defeatLine: 'I... remember now. Deliver me home...',
      victoryLine: 'Lost. Just like me.',
    },
    challenge: {
      type: 'quiz',
      instructions: 'Answer all six questions correctly. Each correct answer damages the Wraith; a strike with no new correct answers lets it hit you.',
      quiz: [
        q('Which protocol makes sure packets arrive complete and in order?', ['HTML', 'TCP', 'CSS', 'DNS'], 1, 'TCP handles ordering and retransmission.'),
        q('What is "?q=cats" in a URL?', ['The fragment', 'The query string', 'The domain', 'The port'], 1, 'The query string passes parameters to the server.'),
        q('Which statement is TRUE?', ['Servers start every HTTP conversation', 'Each request gets one response', 'Clients never send data', 'Routers render pages'], 1, 'Request/response is one-to-one.'),
        q('A device on the Internet is identified by its…', ['Domain name only', 'IP address', 'Screen size', 'Browser'], 1, 'IP addresses identify devices; domains are human-friendly aliases.'),
        q('What does the browser do after it gets the HTML?', ['Shows a blank page', 'Fetches referenced CSS/JS/images and renders', 'Shuts down', 'Asks the router for help'], 1, 'The HTML references sub-resources the browser must download.'),
        q('A weather app fetching the temperature is most likely calling…', ['An API', 'A printer', 'A CSS file', 'An IP router'], 0, 'Apps get data from APIs.'),
      ],
      hints: ['Review the "Packets and routers" section of stage 1.', 'Split the URL at "?" — what comes after?'],
    },
    rewards: R(90, 3, 3, ['packet-ward', 'health-potion']),
  }),

  quizStage({
    slug: 'w1-http-and-https', world: W, order: 5, difficulty: 2, tags: ['internet'],
    title: 'HTTP & HTTPS',
    description: 'Learn the language browsers and servers speak — and how to keep it secret.',
    objectives: ['Know the main HTTP methods', 'Read status codes', 'Explain what HTTPS adds'],
    lesson: {
      sections: [
        { heading: 'Methods', body: 'GET reads data, POST creates, PUT/PATCH update, DELETE removes. A request also has headers (metadata such as Content-Type or cookies) and sometimes a body.', code: 'GET /api/users/7 HTTP/1.1\nHost: example.com\nAccept: application/json' },
        { heading: 'Status codes', body: '2xx success (200 OK, 201 Created) · 3xx redirect (301 Moved Permanently) · 4xx client error (400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found) · 5xx server error (500 Internal Server Error).' },
        { heading: 'HTTPS', body: 'HTTP sends everything in plain text. HTTPS wraps HTTP in TLS encryption: nobody between you and the server can read or modify the data, and a certificate proves the server really is who it claims to be. Always use HTTPS for anything with passwords or personal data — today, that means everything.' },
      ],
      keyPoints: ['GET reads, POST creates, PUT/PATCH update, DELETE removes', '2xx ok · 3xx redirect · 4xx your fault · 5xx server fault', 'HTTPS = HTTP + TLS encryption + certificate'],
    },
    challenge: {
      quiz: [
        q('Which method should a "create account" form use?', ['GET', 'POST', 'DELETE', 'HEAD'], 1, 'POST creates a new resource.'),
        q('What does status 404 mean?', ['Server crashed', 'Not Found', 'Success', 'Redirect'], 1, '4xx = client error; 404 = resource not found.'),
        q('A 500 status code means…', ['The request was perfect', 'Something failed on the server', 'You must log in', 'The page moved'], 1, '5xx errors are server-side failures.'),
        q('What does HTTPS add to HTTP?', ['Faster images', 'Encryption and server identity verification (TLS)', 'More colors', 'Nothing, it is a typo'], 1, 'TLS encrypts traffic and certificates authenticate the server.'),
        q('Which status means "you are not logged in"?', ['200', '301', '401', '503'], 2, '401 Unauthorized: authentication is missing or invalid.'),
      ],
      hints: ['The first digit of a status code tells you the category.', '"S" in HTTPS stands for "Secure".'],
    },
    rewards: R(40, 1),
  }),

  quizStage({
    slug: 'w1-dns', world: W, order: 6, difficulty: 2, tags: ['internet'],
    title: 'DNS: The Phonebook of the Web',
    description: 'Turn names humans remember into numbers machines can route.',
    objectives: ['Explain what DNS does', 'Follow a DNS lookup', 'Know common record types'],
    lesson: {
      sections: [
        { heading: 'Names to numbers', body: 'Computers route by IP address, but humans remember names. DNS (Domain Name System) translates example.com into an IP address like 93.184.216.34.' },
        { heading: 'A lookup', body: 'Your browser checks its cache, then asks a resolver (often your ISP or 1.1.1.1). The resolver asks a root server → the .com server → example.com\'s authoritative name server, which gives the answer. Results are cached for a time called the TTL.' },
        { heading: 'Record types', body: 'A → IPv4 address · AAAA → IPv6 address · CNAME → alias to another name · MX → mail servers · TXT → arbitrary text (used for verification).' },
      ],
      keyPoints: ['DNS turns domain names into IP addresses', 'Resolvers walk root → TLD → authoritative servers', 'A/AAAA = address, CNAME = alias, MX = mail'],
    },
    challenge: {
      quiz: [
        q('What is DNS mainly used for?', ['Encrypting traffic', 'Translating domain names into IP addresses', 'Styling pages', 'Storing passwords'], 1, 'DNS is the Internet\'s phonebook.'),
        q('Which record maps a name to an IPv4 address?', ['MX', 'A', 'CNAME', 'TXT'], 1, 'A records hold IPv4 addresses (AAAA for IPv6).'),
        q('Why are DNS answers cached?', ['To use more memory', 'To make repeated lookups faster', 'To hide websites', 'It is illegal not to'], 1, 'Caching (for the TTL) avoids repeating the whole lookup.'),
        q('www.example.com pointing to example.com is best done with a…', ['CNAME record', 'MX record', '404 status', 'cookie'], 0, 'CNAME creates an alias to another domain name.'),
      ],
      hints: ['Think of a phonebook: name → number.'],
    },
    rewards: R(40, 1),
  }),

  quizStage({
    slug: 'w1-browsers', world: W, order: 7, difficulty: 2, tags: ['internet'],
    title: 'Inside the Browser',
    description: 'From raw HTML text to pixels on your screen.',
    objectives: ['Describe the rendering pipeline', 'Know what the DOM is', 'Use developer tools'],
    lesson: {
      sections: [
        { heading: 'The rendering pipeline', body: '1. Parse HTML → build the DOM (a tree of elements).\n2. Parse CSS → build the CSSOM.\n3. Combine them into the render tree (only visible elements).\n4. Layout: compute the size and position of every box.\n5. Paint: fill in pixels.\n6. Composite: stack the layers on screen.' },
        { heading: 'The DOM', body: 'The Document Object Model is the live tree of elements the browser builds from your HTML. JavaScript reads and changes the DOM — which is how pages update without reloading.' },
        { heading: 'DevTools', body: 'Press F12. Elements shows the DOM and computed CSS, Console runs JavaScript, Network lists every request with its status code and timing. Professional developers live in DevTools.' },
      ],
      keyPoints: ['HTML → DOM, CSS → CSSOM, then layout, paint, composite', 'The DOM is the live element tree JavaScript can change', 'DevTools (F12) shows elements, console and network'],
    },
    challenge: {
      quiz: [
        q('What does the browser build from HTML?', ['The CSSOM', 'The DOM', 'A database', 'A PDF'], 1, 'HTML is parsed into the DOM tree.'),
        q('Which step computes the size and position of every element?', ['Paint', 'Layout', 'DNS', 'Parsing'], 1, 'Layout (also called reflow) calculates geometry.'),
        q('Which DevTools panel shows every request and its status code?', ['Elements', 'Console', 'Network', 'Sources'], 2, 'The Network panel lists all requests.'),
        q('How does JavaScript update a page without reloading?', ['By editing the DOM', 'By restarting the browser', 'By changing DNS', 'It cannot'], 0, 'Scripts modify the DOM and the browser re-renders.'),
      ],
      hints: ['DOM stands for Document Object Model.'],
    },
    rewards: R(45, 1),
  }),

  boss({
    slug: 'w1-boss-cerberus', world: W, order: 8, difficulty: 3, tags: ['internet'],
    title: 'Cerberus of the Ports',
    description: 'Three heads: one guards HTTP, one DNS, one the browser itself.',
    objectives: ['Master HTTP, DNS and the rendering pipeline'],
    lesson: { sections: [{ heading: 'Battle briefing', body: 'Three heads, three domains of knowledge. Every correct answer severs a fang. Answer all to pass.' }], keyPoints: [] },
    boss: {
      name: 'Cerberus', title: 'Hound of the Three Ports', sprite: '🐺', color: '#FF4136', hp: 400, attack: 18,
      personality: 'Three heads that argue with each other — and agree only on devouring you.',
      intro: ['GRRR — port 80! Port 443! Port 53!', 'No packet passes without the right answers. Speak, or be chewed!'],
      taunts: ['Wrong port, little soul!', 'One head bites, the others laugh!'],
      defeatLine: 'The gates... are... open...',
      victoryLine: 'Another soul for the kennel.',
    },
    challenge: {
      type: 'quiz',
      instructions: 'Answer all six questions correctly to defeat Cerberus.',
      quiz: [
        q('HTTPS traffic uses TLS to provide…', ['Compression', 'Encryption and authentication', 'Animations', 'Caching'], 1, 'TLS encrypts and authenticates.'),
        q('Which status code means "created successfully"?', ['200', '201', '302', '404'], 1, '201 Created is returned after a successful POST.'),
        q('Which DNS record type tells the world where to deliver e-mail?', ['A', 'MX', 'AAAA', 'CNAME'], 1, 'MX = mail exchanger.'),
        q('In what order does the browser work?', ['Paint → Layout → Parse', 'Parse → Layout → Paint', 'Layout → DNS → Parse', 'Paint → Parse → DNS'], 1, 'Parse to build trees, layout to compute geometry, then paint.'),
        q('403 Forbidden means…', ['The page does not exist', 'You are identified but not allowed', 'The server crashed', 'Everything is fine'], 1, '403: authenticated (or not) but not permitted.'),
        q('Which method should NOT change data on the server?', ['GET', 'POST', 'PUT', 'DELETE'], 0, 'GET must be safe — reading only.'),
      ],
      hints: ['Remember: 2xx good, 4xx client mistake.', 'MX — think "Mail eXchange".'],
    },
    rewards: R(110, 3, 3, ['hint-scroll', 'health-potion']),
  }),

  quizStage({
    slug: 'w1-hosting-and-domains', world: W, order: 9, difficulty: 2, tags: ['internet'],
    title: 'Hosting & Domains',
    description: 'Where websites live, and how they get their names.',
    objectives: ['Know what hosting is', 'Understand domain registration', 'Compare static hosting, servers and CDNs'],
    lesson: {
      sections: [
        { heading: 'Hosting', body: 'A website must live on a computer that is always on and connected: a host. Options range from shared hosting, to virtual servers (VPS), to cloud platforms (AWS, Render), to static hosts (Vercel, Netlify, GitHub Pages) for sites made only of HTML/CSS/JS.' },
        { heading: 'Domains', body: 'You rent a domain name from a registrar (e.g. Namecheap) for a yearly fee, then point it to your host with DNS records. The part after the last dot is the TLD: .com, .org, .dz, .dev…' },
        { heading: 'CDNs', body: 'A Content Delivery Network copies your files to servers all over the world, so each visitor downloads from a nearby location. Pages load faster and the origin server handles less traffic.' },
      ],
      keyPoints: ['Hosting = an always-on computer serving your site', 'Domains are rented from registrars and pointed with DNS', 'CDNs cache files close to users'],
    },
    challenge: {
      quiz: [
        q('Where do you buy (rent) a domain name?', ['From a registrar', 'From your browser', 'From a CDN only', 'Domains are free forever'], 0, 'Registrars sell domain registrations.'),
        q('A site made only of HTML, CSS and JS can be served by…', ['Static hosting like Vercel or GitHub Pages', 'Only a mainframe', 'A printer', 'Nothing'], 0, 'Static files can be served by any static host or CDN.'),
        q('What is the main benefit of a CDN?', ['Cheaper domains', 'Files served from locations near the user — faster loads', 'Writing CSS for you', 'Encrypting passwords'], 1, 'CDNs reduce latency by serving content close to users.'),
        q('In "codesouls.dev", ".dev" is the…', ['Path', 'TLD (top-level domain)', 'Protocol', 'Port'], 1, 'The TLD is the last segment of the domain.'),
      ],
      hints: ['CDN = Content Delivery Network — delivery from where?'],
    },
    rewards: R(45, 1),
  }),

  codeStage({
    slug: 'w1-frontend-vs-backend', world: W, order: 10, difficulty: 2, tags: ['internet', 'html'],
    title: 'Frontend vs Backend — Your First Page',
    description: 'Learn who does what, then write the first page of your journey.',
    objectives: ['Explain frontend vs backend', 'Write a heading, a paragraph and a link', 'Understand the href attribute'],
    lesson: {
      sections: [
        { heading: 'Two sides of every app', body: 'The frontend is everything that runs in the browser: HTML, CSS and JavaScript the user sees and interacts with. The backend runs on servers: it stores data in databases, checks passwords, and exposes APIs. Code Souls itself has a Next.js frontend and an Express + MongoDB backend.' },
        { heading: 'Your first HTML', body: 'HTML is written with tags. Most tags come in pairs: an opening <p> and a closing </p>. Attributes add information to a tag, like the destination of a link.', code: '<h1>Hello, Web!</h1>\n<p>This is my first page.</p>\n<a href="https://developer.mozilla.org">Learn more</a>' },
      ],
      keyPoints: ['Frontend = browser, backend = server + database', 'Tags usually open and close', 'Links use <a href="...">'],
    },
    challenge: {
      editors: ['html'],
      instructions: 'Write your first page:\n• an <h1> that contains the word "Soul"\n• at least one paragraph <p>\n• a link <a> whose href starts with https://',
      starter: { html: '<!-- Write your first page here -->\n', css: '', js: '' },
      tests: [
        t.el('h1', 'Page has an <h1>', 'h1'),
        t.text('h1text', 'The <h1> contains the word "Soul"', 'h1', 'soul'),
        t.el('p', 'Page has at least one <p>', 'p'),
        t.attr('link', 'A link <a> points to an https:// URL', 'a', 'href', '^https://'),
      ],
      hints: ['Every heading needs an opening <h1> and a closing </h1>.', 'The destination of a link goes in its href attribute, in quotes.'],
      parTimeSec: 300,
    },
    rewards: R(50, 2),
  }),

  boss({
    slug: 'w1-final-inferno-lord', world: W, order: 11, difficulty: 3, tags: ['internet', 'html'], isFinalBoss: true,
    title: 'The Inferno Lord',
    description: 'Keeper of the Gate. Restore the burning status page to prove you are worthy.',
    objectives: ['Build a structured status page with HTML'],
    lesson: { sections: [{ heading: 'Final trial', body: 'The Inferno Lord burned the Gate\'s status page. Rebuild it: a title, a list of services, a link to the docs over HTTPS and a footer. Each requirement you complete is a blow against the Lord.' }], keyPoints: [] },
    boss: {
      name: 'The Inferno Lord', title: 'Keeper of the Gate', sprite: '😈', color: '#FF4136', hp: 600, attack: 22,
      personality: 'Arrogant and ancient, he believes no newcomer can build anything that lasts.',
      intro: ['So, the little soul learned what a packet is. How adorable.', 'Knowledge without creation is ash. Build me a page, mortal — if you can.', 'My flames will consume every unclosed tag.'],
      taunts: ['Ash! Nothing but ash!', 'Your markup crumbles in my fire!'],
      defeatLine: 'Impossible... the Gate... opens to the Abyss...',
      victoryLine: 'Burn, and try again.',
    },
    challenge: {
      editors: ['html'],
      instructions: 'Rebuild the status page of the Gate:\n• an <h1> containing "Status"\n• a <ul> with at least 3 <li> items (one per service)\n• a link <a> to the docs with an https:// href\n• a <footer> element at the bottom',
      starter: { html: '<!-- The status page of the Inferno Gate -->\n', css: '', js: '' },
      tests: [
        t.text('title', 'An <h1> containing "Status"', 'h1', 'status'),
        t.el('list', 'A <ul> list exists', 'ul'),
        t.el('items', 'The list has at least 3 items', 'ul li', 3),
        t.attr('docs', 'A link to the docs uses https://', 'a', 'href', '^https://'),
        t.el('footer', 'A <footer> element', 'footer'),
      ],
      hints: ['A list is <ul> with <li> children inside it.', '<footer> works just like <p> — open it and close it.'],
      parTimeSec: 600,
    },
    rewards: R(160, 4, 8, ['inferno-crown', 'phoenix-feather']),
  }),
];
