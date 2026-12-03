const products = require('../data/products');

function getAllProducts() {
    return products;
}

function getProductsForSale() {
    return products.filter(product => product.isForSale === true);
}

function getProductById(id) {
    return products.find(product => product.id === id);
}

function getProductForSaleById(id) {
    const product = getProductById(id);
    return product && product.isForSale === true ? product : undefined;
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
    getProductsForSale,
    getProductById,
    getProductForSaleById,
    createProduct,
    updateProductById,
    setProductAvailability,
    deleteProductById
};