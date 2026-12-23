/**
 * Challenge validation engine.
 *
 * Static checks (element, attribute, text, css, media, source) are evaluated here by
 * PARSING the player's code — linkedom builds a DOM without executing scripts and
 * postcss parses the stylesheet. Player code is never executed on the server.
 *
 * Behaviour checks (type "js") can only run in the browser sandbox (an iframe with
 * sandbox="allow-scripts" and no same-origin access). The client reports those
 * results; they are flagged `client: true` in the response.
 */
const { parseHTML } = require('linkedom');
const postcss = require('postcss');

const MAX_FILE = 60_000;
const PSEUDO_STATES = ['hover', 'focus', 'focus-visible', 'active'];

function rx(pattern) {
  try {
    return new RegExp(pattern, 'i');
  } catch {
    return /$^/; // never matches
  }
}

function clip(s) {
  return typeof s === 'string' ? s.slice(0, MAX_FILE) : '';
}

function buildContext(files = {}) {
  const html = clip(files.html);
  const css = clip(files.css);
  const js = clip(files.js);
  const doc = /<html[\s>]/i.test(html) ? html : `<!DOCTYPE html><html><head></head><body>${html}</body></html>`;
  const { document } = parseHTML(doc);

  // Styles may be written in the CSS editor or inside <style> tags.
  const inlineStyles = Array.from(document.querySelectorAll('style'))
    .map((s) => s.textContent)
    .join('\n');
  let root = null;
  let cssError = null;
  try {
    root = postcss.parse(`${css}\n${inlineStyles}`);
  } catch (e) {
    cssError = `CSS syntax error${e.line ? ` on line ${e.line}` : ''}: ${e.reason || e.message}`;
  }
  return { document, root, cssError, files: { html, css, js } };
}

function qsa(document, selector) {
  try {
    return Array.from(document.querySelectorAll(selector));
  } catch {
    return [];
  }
}

function safeMatches(el, selector) {
  try {
    return el.matches(selector);
  } catch {
    return false;
  }
}

function insideKeyframes(node) {
  let p = node.parent;
  while (p) {
    if (p.type === 'atrule' && /keyframes$/i.test(p.name)) return true;
    p = p.parent;
  }
  return false;
}

/** Does a CSS rule selector target one of `elements` (optionally in a pseudo state)? */
function ruleTargets(ruleSelector, elements, checkSelector, state) {
  let sel = ruleSelector.trim();
  if (state) {
    const token = `:${state}`;
    if (!sel.includes(token)) return false;
    sel = sel.split(token).join('');
  } else if (PSEUDO_STATES.some((s) => sel.includes(`:${s}`)) || sel.includes('::')) {
    return false;
  }
  if (!sel) return false;
  if (sel === checkSelector) return true;
  return elements.some((el) => safeMatches(el, sel));
}

function declarationsFor(ctx, test, scopeNode) {
  const elements = qsa(ctx.document, test.selector);
  const props = String(test.property).toLowerCase().split('|'); // alternatives, e.g. background|background-color
  const found = [];
  const container = scopeNode || ctx.root;
  if (container) {
    container.walkRules((rule) => {
      if (insideKeyframes(rule)) return; // rules inside @media do count
      const targets = (rule.selectors || []).some((s) => ruleTargets(s, elements, test.selector, test.state));
      if (!targets) return;
      rule.walkDecls((decl) => {
        if (props.includes(decl.prop.toLowerCase())) found.push(decl.value);
      });
    });
  }
  if (!scopeNode && !test.state) {
    // inline style="" attributes
    for (const el of elements) {
      const style = el.getAttribute && el.getAttribute('style');
      if (!style) continue;
      try {
        postcss.parse(`x{${style}}`).walkDecls((decl) => {
          if (props.includes(decl.prop.toLowerCase())) found.push(decl.value);
        });
      } catch {
        /* ignore malformed inline styles */
      }
    }
  }
  return { elements, values: found };
}

const checks = {
  element(test, ctx) {
    const n = qsa(ctx.document, test.selector).length;
    const min = test.min ?? 1;
    const ok = n >= min && (test.max == null || n <= test.max);
    return { passed: ok, message: ok ? `Found ${n}` : `Expected ${test.max != null ? `${min}-${test.max}` : `at least ${min}`} "${test.selector}", found ${n}` };
  },
  attribute(test, ctx) {
    const els = qsa(ctx.document, test.selector);
    const matching = els.filter((el) => {
      if (!el.hasAttribute(test.attr)) return false;
      if (!test.pattern) return true;
      return rx(test.pattern).test(el.getAttribute(test.attr) || '');
    });
    const ok = test.negate ? matching.length === 0 : matching.length >= (test.min ?? 1);
    if (!els.length && !test.negate) return { passed: false, message: `No "${test.selector}" element found` };
    return { passed: ok, message: ok ? 'Attribute OK' : `"${test.selector}" needs a valid ${test.attr} attribute` };
  },
  text(test, ctx) {
    const els = qsa(ctx.document, test.selector);
    const ok = els.some((el) => rx(test.pattern).test((el.textContent || '').trim()));
    return { passed: ok, message: ok ? 'Text OK' : `"${test.selector}" text does not match what is expected` };
  },
  css(test, ctx) {
    if (ctx.cssError) return { passed: false, message: ctx.cssError };
    const { values } = declarationsFor(ctx, test);
    const ok = values.some((v) => (test.pattern ? rx(test.pattern).test(v) : true));
    const target = `${test.selector}${test.state ? `:${test.state}` : ''}`;
    if (!values.length) return { passed: false, message: `No "${test.property}" declared for ${target}` };
    return { passed: ok, message: ok ? `${test.property}: ${values[values.length - 1]}` : `${target} has ${test.property}: ${values.join(', ')} — not what is required` };
  },
  media(test, ctx) {
    if (ctx.cssError) return { passed: false, message: ctx.cssError };
    let ok = false;
    if (ctx.root) {
      ctx.root.walkAtRules('media', (at) => {
        if (ok) return;
        if (test.pattern && !rx(test.pattern).test(at.params)) return;
        if (!test.selector) {
          ok = true;
          return;
        }
        const { values } = declarationsFor(ctx, { ...test, pattern: undefined }, at);
        ok = values.some((v) => (test.valuePattern ? rx(test.valuePattern).test(v) : true));
      });
    }
    return { passed: ok, message: ok ? 'Media query OK' : 'Required @media rule not found' };
  },
  source(test, ctx) {
    const src = ctx.files[test.file || 'js'] || '';
    const hit = rx(test.pattern).test(src);
    const ok = test.negate ? !hit : hit;
    return { passed: ok, message: ok ? 'OK' : test.negate ? 'Remove the forbidden pattern' : 'Required code not found' };
  },
};

/**
 * Grade a code challenge.
 * @param {object} challenge  stage.challenge
 * @param {object} files      { html, css, js }
 * @param {object} clientResults { [testId]: boolean } for "js" tests run in the browser sandbox
 */
function gradeCode(challenge, files = {}, clientResults = {}) {
  // Only the files the player can edit come from the submission; the rest are always the starter files.
  const editable = new Set(challenge.editors && challenge.editors.length ? challenge.editors : ['html', 'css', 'js']);
  const starter = challenge.starter || {};
  const merged = {};
  for (const k of ['html', 'css', 'js']) merged[k] = editable.has(k) ? files[k] || '' : starter[k] || '';
  const ctx = buildContext(merged);
  const results = (challenge.tests || []).map((test) => {
    if (test.type === 'js') {
      const passed = clientResults[test.id] === true;
      return { id: test.id, label: test.label, passed, client: true, message: passed ? 'Passed in sandbox' : 'Failed in sandbox (run the tests in the editor)' };
    }
    const fn = checks[test.type];
    if (!fn) return { id: test.id, label: test.label, passed: false, message: `Unknown check type ${test.type}` };
    const r = fn(test, ctx);
    return { id: test.id, label: test.label, passed: r.passed, message: r.message };
  });
  const passedCount = results.filter((r) => r.passed).length;
  return { results, passedCount, total: results.length, allPassed: passedCount === results.length && results.length > 0 };
}

/** Grade a quiz. Correct answers are never revealed for wrong responses — only the explanation. */
function gradeQuiz(challenge, answers = []) {
  const quiz = challenge.quiz || [];
  const results = quiz.map((q, i) => {
    const passed = answers[i] === q.answer;
    return { id: `q${i + 1}`, label: q.question, passed, message: passed ? q.explanation || 'Correct' : 'Not quite. Re-read the lesson section on this topic.' };
  });
  const passedCount = results.filter((r) => r.passed).length;
  const ratio = quiz.length ? passedCount / quiz.length : 0;
  return { results, passedCount, total: quiz.length, ratio, allPassed: ratio >= (challenge.passRatio ?? 0.7) };
}

function grade(stage, submission = {}) {
  if (stage.challenge.type === 'quiz') return gradeQuiz(stage.challenge, submission.answers);
  return gradeCode(stage.challenge, submission.files, submission.clientResults);
}

module.exports = { grade, gradeCode, gradeQuiz, buildContext };
