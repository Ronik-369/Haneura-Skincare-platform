const express = require('express');
const router = express.Router();
const { getProducts, addProduct, deleteProduct } = require('../controllers/productController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.get('/', getProducts);
router.post('/', protect, authorize('Admin'), addProduct);
router.delete('/:id', protect, authorize('Admin'), deleteProduct);

module.exports = router;
