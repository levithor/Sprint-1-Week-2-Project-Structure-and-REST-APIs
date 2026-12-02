const express = require('express');
const productController = require('../controllers/productController');

const router = express.Router();

router.get('/', productController.getAllProducts);

router.get('/:id', productController.getProductById);

router.post('/', productController.createProduct);

router.patch('/:id/availability', productController.updateProductAvailability);

router.patch('/:id', productController.updateProductById);

router.delete('/:id', productController.deleteProductById);

module.exports = router;