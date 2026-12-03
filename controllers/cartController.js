const cartService = require('../services/cartService');
const createHttpError = require('../utils/httpError');
const {
    isValidCartData,
    isValidCheckoutData
} = require('../validators/cartValidator');

function calculateCart(req, res, next) {
    if (!isValidCartData(req.body)) {
        return next(createHttpError(400, 'Invalid cart data.'));
    }

    const result = cartService.calculateCart(req.body.items);
    if (result.error) {
        return next(createHttpError(result.error.statusCode, result.error.message));
    }

    return res.status(200).json(result);
}

function checkoutCart(req, res, next) {
    if (!isValidCheckoutData(req.body)) {
        return next(createHttpError(400, 'Invalid checkout data.'));
    }

    const result = cartService.checkoutCart(req.body.items, req.body.amountPaid);
    if (result.error) {
        return next(createHttpError(result.error.statusCode, result.error.message));
    }

    return res.status(200).json(result);
}

module.exports = { calculateCart, checkoutCart };