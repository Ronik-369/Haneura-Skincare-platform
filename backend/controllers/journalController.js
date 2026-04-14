const Journal = require('../models/Journal');

// @desc    Get all journals (approved for public, all for Doctor/Admin)
// @route   GET /api/journals
// @access  Public (approved only) / Private (all for Doctor/Admin)
const getJournals = async (req, res) => {
    try {
        // If authenticated as Doctor or Admin, return all journals
        // Otherwise, return only approved journals for public viewing
        const filter = (req.user && (req.user.role === 'Doctor' || req.user.role === 'Admin')) 
            ? {} 
            : { isApproved: true };
        
        const journals = await Journal.find(filter).populate('author', 'name');
        res.json(journals);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create a journal
// @route   POST /api/journals
// @access  Private/Doctor
const createJournal = async (req, res) => {
    try {
        const { title, content, category } = req.body;
        const journal = await Journal.create({
            title,
            content,
            category,
            author: req.user._id
        });
        res.status(201).json(journal);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete a journal
// @route   DELETE /api/journals/:id
// @access  Private/Doctor/Admin
const deleteJournal = async (req, res) => {
    try {
        const journal = await Journal.findById(req.params.id);
        if (journal) {
            if (req.user.role === 'Doctor' && journal.author.toString() !== req.user._id.toString()) {
                return res.status(403).json({ message: 'Not authorized to delete this journal' });
            }
            await journal.deleteOne();
            res.json({ message: 'Journal removed' });
        } else {
            res.status(404).json({ message: 'Journal not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Approve a journal
// @route   PUT /api/journals/:id/approve
// @access  Private/Admin
const approveJournal = async (req, res) => {
    try {
        const journal = await Journal.findById(req.params.id);
        if (journal) {
            journal.isApproved = true;
            const updatedJournal = await journal.save();
            res.json(updatedJournal);
        } else {
            res.status(404).json({ message: 'Journal not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getJournals, createJournal, deleteJournal, approveJournal };
