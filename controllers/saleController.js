const saleService = require('../services/saleService');

function getAllSales(req, res) {
    const sales = saleService.getAllSales();
    return res.status(200).json(sales);
}

module.exports = {
    getAllSales
};