function isValidCartData(data) {
    if (!isValidCartItems(data && data.items)) {
        return false;
    }

    return data !== null && typeof data === 'object' && !Array.isArray(data)
        && Object.keys(data).length === 1;
}

function isValidCheckoutData(data) {
    return data !== null && typeof data === 'object' && !Array.isArray(data)
        && Object.keys(data).length === 2
        && Object.prototype.hasOwnProperty.call(data, 'amountPaid')
        && typeof data.amountPaid === 'number'
        && Number.isFinite(data.amountPaid)
        && data.amountPaid >= 0
        && data.amountPaid <= Number.MAX_SAFE_INTEGER / 100
        && isValidCartItems(data.items);
}

function isValidCartItems(items) {
    if (!Array.isArray(items) || items.length === 0 || items.length > 100) {
        return false;
    }

    const productIds = new Set();
    return items.every(item => {
        if (item === null || typeof item !== 'object' || Array.isArray(item)
            || Object.keys(item).length !== 2
            || !Number.isSafeInteger(item.productId) || item.productId < 1
            || !Number.isSafeInteger(item.quantity) || item.quantity < 1
            || productIds.has(item.productId)) {
            return false;
        }

        productIds.add(item.productId);
        return true;
    });
}

module.exports = { isValidCartData, isValidCheckoutData };
