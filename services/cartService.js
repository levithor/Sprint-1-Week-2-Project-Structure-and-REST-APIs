const productService = require('./productService');

const DISCOUNT_THRESHOLD = 500;
const DISCOUNT_RATE = 0.1;

function roundMoney(amount) {
    return Math.round((amount + Number.EPSILON) * 100) / 100;
}

function calculateCart(items) {
    const lines = [];

    for (const item of items) {
        const product = productService.getProductById(item.productId);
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

        lines.push({
            productId: product.id,
            name: product.name,
            quantity: item.quantity,
            unitPrice: product.price,
            lineTotal: roundMoney(product.price * item.quantity),
            stock: product.stock
        });
    }

    const subtotal = roundMoney(lines.reduce((sum, line) => sum + line.lineTotal, 0));
    const discount = subtotal > DISCOUNT_THRESHOLD
        ? roundMoney(subtotal * DISCOUNT_RATE)
        : 0;

    return {
        items: lines,
        subtotal,
        discount,
        total: roundMoney(subtotal - discount)
    };
}

function checkoutCart(items, amountPaid) {
    const calculation = calculateCart(items);
    if (calculation.error) {
        return calculation;
    }

    const paidAmount = roundMoney(amountPaid);
    if (paidAmount < calculation.total) {
        return {
            ...calculation,
            payment: {
                paid: false,
                amountPaid: paidAmount,
                shortfall: roundMoney(calculation.total - paidAmount)
            }
        };
    }

    const stockUpdate = productService.decrementProductStock(items);
    if (stockUpdate.error) {
        return stockUpdate;
    }

    return {
        ...calculation,
        payment: {
            paid: true,
            amountPaid: paidAmount,
            change: roundMoney(paidAmount - calculation.total)
        }
    };
}

module.exports = { calculateCart, checkoutCart };