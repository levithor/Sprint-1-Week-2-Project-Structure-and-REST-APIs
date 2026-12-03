const products = require('../data/products');

function getAllProducts() {
    return products;
}

function getProductsForSale() {
    return products.filter(product => product.isForSale === true);
}

function getProductPage(filters) {
    const filteredProducts = getAllProducts().filter(product => {
        const matchesQuery = product.name.toLocaleLowerCase().includes(filters.q)
            || String(product.id).includes(filters.q);
        const matchesCategory = filters.categoryId === undefined
            || product.categoryId === filters.categoryId;
        const matchesAvailability = filters.isForSale === undefined
            || product.isForSale === filters.isForSale;
        const matchesStock = filters.inStock === undefined
            || (product.stock > 0) === filters.inStock;

        return matchesQuery && matchesCategory && matchesAvailability && matchesStock;
    });

    const direction = filters.sortOrder === 'asc' ? 1 : -1;
    filteredProducts.sort((left, right) => {
        const leftValue = left[filters.sortBy];
        const rightValue = right[filters.sortBy];
        const comparison = typeof leftValue === 'string'
            ? leftValue.localeCompare(rightValue)
            : leftValue - rightValue;

        return comparison * direction || left.id - right.id;
    });

    const filteredCount = filteredProducts.length;
    const totalPages = Math.ceil(filteredCount / filters.limit);
    const offset = (filters.page - 1) * filters.limit;

    return {
        data: filteredProducts.slice(offset, offset + filters.limit),
        pagination: {
            page: filters.page,
            limit: filters.limit,
            filteredCount,
            totalPages
        }
    };
}

function getProductById(id) {
    return products.find(product => product.id === id);
}

function getProductForSaleById(id) {
    const product = getProductById(id);
    return product && product.isForSale === true ? product : undefined;
}

function decrementProductStock(items) {
    const productsToUpdate = [];

    for (const item of items) {
        const product = getProductById(item.productId);
        if (!product || !product.isForSale) {
            return {
                error: {
                    statusCode: 409,
                    message: `Product ${item.productId} is not available for sale.`
                }
            };
        }
        if (item.quantity > product.stock) {
            return {
                error: {
                    statusCode: 409,
                    message: `Insufficient stock for product ${item.productId}.`
                }
            };
        }
        productsToUpdate.push({ product, quantity: item.quantity });
    }

    for (const item of productsToUpdate) {
        item.product.stock -= item.quantity;
    }

    return {};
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
    getProductPage,
    getProductById,
    getProductForSaleById,
    decrementProductStock,
    createProduct,
    updateProductById,
    setProductAvailability,
    deleteProductById
};