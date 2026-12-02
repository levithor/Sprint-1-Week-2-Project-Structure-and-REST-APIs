const sales = require('../data/sales');

function getAllSales() {
    return sales;
}

function getSaleById(id) {
    return sales.find(sale => sale.id === id);
}

function createSale(saleData) {
    const id = sales.reduce((max, sale) => Math.max(max, sale.id), 0) + 1;
    const newSale = { ...saleData, id };
    sales.push(newSale);
    return newSale;
}

function updateSaleById(id, update) {
    const sale = getSaleById(id);
    if (!sale) {
        return undefined;
    } else {
        Object.assign(sale, update);
        return sale;
    }
}

function deleteSaleById(id) {
    const index = sales.findIndex(sale => sale.id === id);
    if (index === -1) {
        return false;
    } else {
        sales.splice(index, 1);
        return true;
    }
}

module.exports = {
    getAllSales,
    getSaleById,
    createSale,
    updateSaleById,
    deleteSaleById
};