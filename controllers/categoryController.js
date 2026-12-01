const categoryService = require('../services/categoryService');

function getAllCategories(req, res) {
    const categories = categoryService.getAllCategories();
    return res.status(200).json(categories);
}

module.exports = {
    getAllCategories
};