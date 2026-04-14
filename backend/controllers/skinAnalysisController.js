const { analyzeSkin } = require('../engine/skinAnalyzer');
const { getRecommendations } = require('../engine/recommendationEngine');
const User = require('../models/User');
const Product = require('../models/Product');
const Doctor = require('../models/Doctor');
const Journal = require('../models/Journal');

const analyzeSkinHandler = async (req, res) => {
  try {
    const { answers } = req.body;
    const skinProfile = analyzeSkin(answers);
    const recommendations = await getRecommendations(skinProfile, { Product, Doctor, Journal });

    await User.findByIdAndUpdate(req.user._id, {
      skinType: skinProfile.skinType,
      skinConcerns: skinProfile.concerns,
      skinConfidence: skinProfile.confidence
    });

    res.json({ skinProfile, recommendations });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { analyzeSkinHandler };
