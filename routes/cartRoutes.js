const express = require('express');
const cartController = require('../controllers/cartController');

const router = express.Router();

router.post('/calculate', cartController.calculateCart);
router.post('/checkout', cartController.checkoutCart);

module.exports = router;