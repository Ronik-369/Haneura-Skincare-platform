/**
 * Recommendation Engine
 * Generates product, doctor, and journal recommendations based on a user's skin profile.
 */

/**
 * @param {Object} skinProfile - { skinType: string, concerns: string[] }
 * @param {Object} models - { Product, Doctor, Journal } Mongoose models
 * @returns {Promise<{ products: Array, doctors: Array, journals: Array }>}
 */
async function getRecommendations(skinProfile, { Product, Doctor, Journal }) {
  const { skinType, concerns } = skinProfile;

  // Product matching: primary by skinType + concern matching, deduplicated
  const primaryProducts = await Product.find({ skinType });
  const concernProducts =
    concerns.length > 0 ? await Product.find({ skinType: { $in: concerns } }) : [];

  // Deduplicate by _id
  const seen = new Set(primaryProducts.map((p) => p._id.toString()));
  const allProducts = [...primaryProducts];
  for (const p of concernProducts) {
    if (!seen.has(p._id.toString())) {
      seen.add(p._id.toString());
      allProducts.push(p);
    }
  }

  // Doctor matching: specialization contains skinType or any concern
  const searchTerms = [skinType, ...concerns];
  const doctors = await Doctor.find({
    specialization: { $in: searchTerms },
  })
    .limit(3)
    .select('-password');

  // Journal matching: approved + category matches skinType or concerns
  const journals = await Journal.find({
    isApproved: true,
    category: { $in: searchTerms },
  }).limit(3);

  return { products: allProducts, doctors, journals };
}

module.exports = { getRecommendations };
