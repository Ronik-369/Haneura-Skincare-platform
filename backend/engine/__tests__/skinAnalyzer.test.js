'use strict';

const fc = require('fast-check');
const { analyzeSkin, QUESTION_WEIGHTS } = require('../skinAnalyzer');

// Build per-question arbitraries from the actual QUESTION_WEIGHTS keys
const answerArb = fc.record({
  q1:  fc.constantFrom(...Object.keys(QUESTION_WEIGHTS.q1)),
  q2:  fc.constantFrom(...Object.keys(QUESTION_WEIGHTS.q2)),
  q3:  fc.constantFrom(...Object.keys(QUESTION_WEIGHTS.q3)),
  q4:  fc.constantFrom(...Object.keys(QUESTION_WEIGHTS.q4)),
  q5:  fc.constantFrom(...Object.keys(QUESTION_WEIGHTS.q5)),
  q6:  fc.constantFrom(...Object.keys(QUESTION_WEIGHTS.q6)),
  q7:  fc.constantFrom(...Object.keys(QUESTION_WEIGHTS.q7)),
  q8:  fc.constantFrom(...Object.keys(QUESTION_WEIGHTS.q8)),
  q9:  fc.constantFrom(...Object.keys(QUESTION_WEIGHTS.q9)),
  q10: fc.constantFrom(...Object.keys(QUESTION_WEIGHTS.q10)),
});

const VALID_SKIN_TYPES = new Set(['Oily', 'Dry', 'Combination']);
const VALID_CONCERNS   = new Set(['Acne', 'Sensitivity', 'Pigmentation', 'Dehydration']);

/**
 * Property 1: Skin type classification is exhaustive and mutually exclusive
 * Validates: Requirements 3.3, 3.4, 3.5, 3.6
 */
test('Property 1: analyzeSkin returns exactly one of {Oily, Dry, Combination} for any answer set', () => {
  fc.assert(
    fc.property(answerArb, (answers) => {
      const { skinType } = analyzeSkin(answers);
      return VALID_SKIN_TYPES.has(skinType);
    }),
    { numRuns: 100 }
  );
});

/**
 * Property 2: Detected concerns are always a subset of the defined concern vocabulary
 * Validates: Requirements 3.7, 3.8
 */
test('Property 2: every concern in the returned list is a member of {Acne, Sensitivity, Pigmentation, Dehydration}', () => {
  fc.assert(
    fc.property(answerArb, (answers) => {
      const { concerns } = analyzeSkin(answers);
      return concerns.every((c) => VALID_CONCERNS.has(c));
    }),
    { numRuns: 100 }
  );
});

/**
 * Property 3: Confidence is always in range [0, 100]
 * Validates: Requirements 3.9
 */
test('Property 3: 0 <= confidence <= 100 for any answer set', () => {
  fc.assert(
    fc.property(answerArb, (answers) => {
      const { confidence } = analyzeSkin(answers);
      return confidence >= 0 && confidence <= 100;
    }),
    { numRuns: 100 }
  );
});
