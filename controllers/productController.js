const productService = require('../services/productService');
const createHttpError = require('../utils/httpError');
const {
    isValidProductData,
    isValidProductAvailabilityData
} = require('../validators/productValidator');
const { parseProductQuery } = require('../validators/productQueryValidator');

function getAllProducts(req, res, next) {
    const filters = parseProductQuery(req.query);
    if (!filters) {
        return next(createHttpError(400, 'Invalid product query parameters.'));
    }

    const products = productService.getProductPage(filters);
    return res.status(200).json(products);
}

function getProductById(req, res, next) {
    const id = Number(req.params.id);
    const product = productService.getProductForSaleById(id);
    if (!product) {
        return next(createHttpError(404, 'Product not found or not available for sale.'));
    }

    return res.status(200).json(product);
}

function createProduct(req, res, next) {
    const productData = req.body;

    if (!isValidProductData(productData, true)) {
        return next(createHttpError(400, 'Invalid product data.'));
    }

    const product = productService.createProduct(productData);
    if (!product) {
        return next(createHttpError(409, 'A product with this ID already exists.'));
    }

    return res.status(201).json(product);
}

function updateProductById(req, res, next) {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
        return next(createHttpError(400, 'Invalid product ID.'));
    }

    const updates = req.body;
    if (!isValidProductData(updates, true)) {
        return next(createHttpError(400, 'Invalid product update.'));
    }
    if (updates.id !== id) {
        return next(createHttpError(400, 'The product ID in the body must match the ID in the path.'));
    }

    const product = productService.updateProductById(id, updates);
    if (!product) {
        return next(createHttpError(404, 'Product not found.'));
    }

    return res.status(200).json(product);
}

function updateProductAvailability(req, res, next) {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
        return next(createHttpError(400, 'Invalid product ID.'));
    }

    const body = req.body;
    if (!isValidProductAvailabilityData(body)) {
        return next(createHttpError(400, 'Invalid product availability update.'));
    }

    const product = productService.setProductAvailability(id, body.isForSale);
    if (!product) {
        return next(createHttpError(404, 'Product not found.'));
    }

    return res.status(200).json(product);
}

// Learn this
function deleteProductById(req, res, next) {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
        return next(createHttpError(400, 'Invalid product ID.'));
    }

    const deleted = productService.deleteProductById(id);
    if (!deleted) {
        return next(createHttpError(404, 'Product not found.'));
    }

    return res.status(204).end();
}

module.exports = {
    getAllProducts,
    getProductById,
    createProduct,
    updateProductById,
    updateProductAvailability,
    deleteProductById
};