/* Small builders that keep the content files readable. */

const t = {
  el: (id, label, selector, min = 1, max) => ({ id, label, type: 'element', selector, min, ...(max != null ? { max } : {}) }),
  attr: (id, label, selector, attr, pattern) => ({ id, label, type: 'attribute', selector, attr, ...(pattern ? { pattern } : {}) }),
  noAttr: (id, label, selector, attr, pattern) => ({ id, label, type: 'attribute', selector, attr, pattern, negate: true }),
  text: (id, label, selector, pattern) => ({ id, label, type: 'text', selector, pattern }),
  css: (id, label, selector, property, pattern, state) => ({ id, label, type: 'css', selector, property, ...(pattern ? { pattern } : {}), ...(state ? { state } : {}) }),
  media: (id, label, pattern, selector, property, valuePattern) => ({ id, label, type: 'media', pattern, selector, property, valuePattern }),
  src: (id, label, file, pattern) => ({ id, label, type: 'source', file, pattern }),
  noSrc: (id, label, file, pattern) => ({ id, label, type: 'source', file, pattern, negate: true }),
  /** Behaviour test, executed only in the browser sandbox. `code` is an async function body using (doc, cs). */
  js: (id, label, code) => ({ id, label, type: 'js', code }),
};

/**
 * A quiz question. Options are written with the correct answer wherever it reads naturally; they are then shuffled
 * deterministically (seeded by the question text) so the correct answer's position can't be guessed, while
 * staying stable across seeds and deployments.
 */
function q(question, options, answer, explanation) {
  let seed = 0;
  for (const ch of question) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
  const order = options.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1103515245) + 12345) >>> 0;
    const j = (seed >>> 16) % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  return { question, options: order.map((i) => options[i]), answer: order.indexOf(answer), explanation };
}

function quizStage(def) {
  return {
    kind: 'stage',
    ...def,
    challenge: {
      type: 'quiz',
      passRatio: 0.75,
      parTimeSec: 150,
      timeLimitSec: 600,
      instructions: 'Answer the questions. You need 75% correct to clear the stage; a perfect score is needed for 3 stars.',
      ...def.challenge,
    },
  };
}

function codeStage(def) {
  return {
    kind: 'stage',
    ...def,
    challenge: { type: 'code', runtime: 'web', parTimeSec: 420, timeLimitSec: 1500, ...def.challenge },
  };
}

function boss(def) {
  const isQuiz = def.challenge.type === 'quiz';
  return {
    kind: 'boss',
    ...def,
    challenge: {
      ...(isQuiz ? { type: 'quiz', passRatio: 1, parTimeSec: 240, timeLimitSec: 900 } : { type: 'code', runtime: 'web', parTimeSec: 720, timeLimitSec: 2100 }),
      ...def.challenge,
    },
  };
}

module.exports = { t, q, quizStage, codeStage, boss };
