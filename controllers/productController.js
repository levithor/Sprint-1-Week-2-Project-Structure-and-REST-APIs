const productService = require('../services/productService');

function getAllProducts(req, res) {
    const products = productService.getAllProducts();
    return res.status(200).json(products);
}

function getProductById(req, res) {
    const id = Number(req.params.id);
    const product = productService.getProductById(id);
    if (!product) {
        return res.status(404).json({ message: "Product not found."});
    } else {
        return res.status(200).json(product);
    }
}

module.exports = {
    getAllProducts,
    getProductById
};