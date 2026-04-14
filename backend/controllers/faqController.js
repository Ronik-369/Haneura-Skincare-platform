const FAQ = require('../models/FAQ');

// @desc    Get all FAQs
// @route   GET /api/faqs
// @access  Public
const getFAQs = async (req, res) => {
    try {
        const faqs = await FAQ.find({});
        res.json(faqs);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create a FAQ
// @route   POST /api/faqs
// @access  Private/Admin
const createFAQ = async (req, res) => {
    try {
        const { question, answer } = req.body;
        const faq = await FAQ.create({ question, answer });
        res.status(201).json(faq);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete a FAQ
// @route   DELETE /api/faqs/:id
// @access  Private/Admin
const deleteFAQ = async (req, res) => {
    try {
        const faq = await FAQ.findById(req.params.id);
        if (!faq) {
            return res.status(404).json({ message: 'FAQ not found' });
        }
        await faq.deleteOne();
        res.json({ message: 'FAQ removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getFAQs, createFAQ, deleteFAQ };
