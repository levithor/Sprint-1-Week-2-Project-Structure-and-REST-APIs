const saleService = require('../services/saleService');
const createHttpError = require('../utils/httpError');
const { isValidSaleData } = require('../validators/saleValidator');

function getAllSales(req, res) {
    const sales = saleService.getAllSales();
    return res.status(200).json(sales);
}

function getSaleById(req, res, next) {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
        return next(createHttpError(400, 'Invalid sale ID.'));
    }

    const sale = saleService.getSaleById(id);
    if (!sale) {
        return next(createHttpError(404, 'Sale not found.'));
    }

    return res.status(200).json(sale);
}

function createSale(req, res, next) {
    const saleData = req.body;
    if (!isValidSaleData(saleData)) {
        return next(createHttpError(400, 'Invalid sale data.'));
    }

    const sale = saleService.createSale(saleData);
    return res.status(201).json(sale);
}

function updateSaleById(req, res, next) {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
        return next(createHttpError(400, 'Invalid sale ID.'));
    }

    const updates = req.body;
    if (!isValidSaleData(updates)) {
        return next(createHttpError(400, 'Invalid sale update.'));
    }

    const sale = saleService.updateSaleById(id, updates);
    if (!sale) {
        return next(createHttpError(404, 'Sale not found.'));
    }

    return res.status(200).json(sale);
}

function deleteSaleById(req, res, next) {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
        return next(createHttpError(400, 'Invalid sale ID.'));
    }

    const deleted = saleService.deleteSaleById(id);
    if (!deleted) {
        return next(createHttpError(404, 'Sale not found.'));
    }

    return res.status(204).end();
}

module.exports = {
    getAllSales,
    getSaleById,
    createSale,
    updateSaleById,
    deleteSaleById
};