const categoryService = require('../services/categoryService');
const createHttpError = require('../utils/httpError');
const { isValidCategoryData } = require('../validators/categoryValidator');

function getAllCategories(req, res) {
    const categories = categoryService.getAllCategories();
    return res.status(200).json(categories);
}

function getCategoryById(req, res, next) {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
        return next(createHttpError(400, 'Invalid category ID.'));
    }

    const category = categoryService.getCategoryById(id);
    if (!category) {
        return next(createHttpError(404, 'Category not found.'));
    }

    return res.status(200).json(category);
}

function createCategory(req, res, next) {
    const categoryData = req.body;
    if (!isValidCategoryData(categoryData)) {
        return next(createHttpError(400, 'Invalid category data.'));
    }

    const category = categoryService.createCategory(categoryData);
    return res.status(201).json(category);
}

function updateCategoryById(req, res, next) {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
        return next(createHttpError(400, 'Invalid category ID.'));
    }

    const updates = req.body;
    if (!isValidCategoryData(updates)) {
        return next(createHttpError(400, 'Invalid category update.'));
    }

    const category = categoryService.updateCategoryById(id, updates);
    if (!category) {
        return next(createHttpError(404, 'Category not found.'));
    }

    return res.status(200).json(category);
}

function deleteCategoryById(req, res, next) {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
        return next(createHttpError(400, 'Invalid category ID.'));
    }

    const deleted = categoryService.deleteCategoryById(id);
    if (!deleted) {
        return next(createHttpError(404, 'Category not found.'));
    }

    return res.status(204).end();
}

module.exports = {
    getAllCategories,
    getCategoryById,
    createCategory,
    updateCategoryById,
    deleteCategoryById
};