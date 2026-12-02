const products = require('../data/products');

function getAllProducts() {
    return products;
}

function getProductById(id) {
    return products.find(product => product.id === id);
}

function createProduct(productData) {
    if (getProductById(productData.id)) {
        return undefined;
    }

    const newProduct = { isForSale: true, ...productData };
    products.push(newProduct);
    return newProduct;
}

function updateProductById(id, update) {
    const product = getProductById(id);
    if (!product || update.id !== id) {
        return undefined;
    }

    Object.assign(product, update);
    return product;
}

function setProductAvailability(id, isForSale) {
    const product = getProductById(id);
    if (!product) {
        return undefined;
    }

    product.isForSale = isForSale;
    return product;
}

function deleteProductById(id) {
    const index = products.findIndex(product => product.id === id);
    if (index === -1) {
        return false;
    } else {
        products.splice(index, 1);
        return true;
    }

}

module.exports = {
    getAllProducts,
    getProductById,
    createProduct,
    updateProductById,
    setProductAvailability,
    deleteProductById
};