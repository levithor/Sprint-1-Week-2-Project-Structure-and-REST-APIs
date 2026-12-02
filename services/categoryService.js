const categories = require('../data/categories');

function getAllCategories() {
    return categories;
}

function getCategoryById(id) {
    return categories.find(category => category.id === id);
}

function createCategory(categoryData) {
    const id = categories.reduce((max, category) => Math.max(max, category.id), 0) + 1;
    const newCategory = { ...categoryData, id };
    categories.push(newCategory);
    return newCategory;
}

function updateCategoryById(id, update) {
    const category = getCategoryById(id);
    if (!category) {
        return undefined;
    } else {
        Object.assign(category, update);
        return category;
    }
}

function deleteCategoryById(id) {
    const index = categories.findIndex(category => category.id === id);
    if (index === -1) {
        return false;
    } else {
        categories.splice(index, 1);
        return true;
    }
}

module.exports = {
    getAllCategories,
    getCategoryById,
    createCategory,
    updateCategoryById,
    deleteCategoryById
};