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

const q = (question, options, answer, explanation) => ({ question, options, answer, explanation });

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
