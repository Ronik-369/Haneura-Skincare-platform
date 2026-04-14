'use strict';

const fc = require('fast-check');
const { getRecommendations } = require('../recommendationEngine');

// ---------------------------------------------------------------------------
// Mock model factory
// ---------------------------------------------------------------------------

/**
 * makeMockModel(items)
 * Returns an object that mimics a Mongoose model's query interface.
 * Supports: .find(query) → chainable with .limit(n) and .select(fields)
 */
function makeMockModel(items) {
  return {
    find(query) {
      // Apply filtering based on the query object
      let filtered = items.filter((item) => {
        for (const [key, value] of Object.entries(query)) {
          if (value && typeof value === 'object' && '$in' in value) {
            // { field: { $in: [...] } }
            if (!value.$in.includes(item[key])) return false;
          } else {
            // Exact match
            if (item[key] !== value) return false;
          }
        }
        return true;
      });

      // Chainable result object
      const chain = {
        _items: filtered,
        limit(n) {
          this._items = this._items.slice(0, n);
          return this;
        },
        select(_fields) {
          // In tests we don't strip fields — just return as-is
          return Promise.resolve(this._items);
        },
        then(resolve, reject) {
          return Promise.resolve(this._items).then(resolve, reject);
        },
      };

      return chain;
    },
  };
}

// ---------------------------------------------------------------------------
// Arbitraries
// ---------------------------------------------------------------------------

const SKIN_TYPES = ['Oily', 'Dry', 'Combination'];
const ALL_CONCERNS = ['Acne', 'Sensitivity', 'Pigmentation', 'Dehydration'];
const ALL_PRODUCT_SKIN_TYPES = [...SKIN_TYPES, ...ALL_CONCERNS];

/** Generate a skin profile with a valid skinType and a subset of concerns */
const skinProfileArb = fc.record({
  skinType: fc.constantFrom(...SKIN_TYPES),
  concerns: fc.subarray(ALL_CONCERNS),
});

/** Generate a single product with a skinType from the full valid set */
const productArb = fc.record({
  _id: fc.uuid(),
  skinType: fc.constantFrom(...ALL_PRODUCT_SKIN_TYPES),
  productName: fc.string({ minLength: 1, maxLength: 20 }),
});

/** Generate a single doctor */
const doctorArb = fc.record({
  _id: fc.uuid(),
  name: fc.string({ minLength: 1, maxLength: 20 }),
  specialization: fc.constantFrom(...ALL_PRODUCT_SKIN_TYPES),
});

/** Generate a single journal (mix of approved/unapproved) */
const journalArb = fc.record({
  _id: fc.uuid(),
  title: fc.string({ minLength: 1, maxLength: 20 }),
  isApproved: fc.boolean(),
  category: fc.constantFrom(...ALL_PRODUCT_SKIN_TYPES),
});

// ---------------------------------------------------------------------------
// Property 4: Every recommended product matches skinType or one of the concerns
// Validates: Requirements 4.1, 4.2
// ---------------------------------------------------------------------------

test('Property 4: every product in recommendations has skinType equal to profile skinType or one of its concerns', async () => {
  await fc.assert(
    fc.asyncProperty(
      skinProfileArb,
      fc.array(productArb, { minLength: 0, maxLength: 20 }),
      async (profile, products) => {
        const Product = makeMockModel(products);
        // Doctor and Journal mocks — empty, not relevant for this property
        const Doctor = makeMockModel([]);
        const Journal = makeMockModel([]);

        const result = await getRecommendations(profile, { Product, Doctor, Journal });

        const validSkinTypes = new Set([profile.skinType, ...profile.concerns]);

        return result.products.every((p) => validSkinTypes.has(p.skinType));
      }
    ),
    { numRuns: 100 }
  );
});

// ---------------------------------------------------------------------------
// Property 5: doctors.length <= 3 and journals.length <= 3
// Validates: Requirements 4.3, 4.4
// ---------------------------------------------------------------------------

test('Property 5: recommendations.doctors.length <= 3 and recommendations.journals.length <= 3 for any profile and catalog', async () => {
  await fc.assert(
    fc.asyncProperty(
      skinProfileArb,
      fc.array(doctorArb, { minLength: 0, maxLength: 10 }),
      fc.array(journalArb, { minLength: 0, maxLength: 10 }),
      async (profile, doctors, journals) => {
        const Product = makeMockModel([]);
        const Doctor = makeMockModel(doctors);
        const Journal = makeMockModel(journals);

        const result = await getRecommendations(profile, { Product, Doctor, Journal });

        return result.doctors.length <= 3 && result.journals.length <= 3;
      }
    ),
    { numRuns: 100 }
  );
});
