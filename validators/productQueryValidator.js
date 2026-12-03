const MAX_LIMIT = 100;
const MAX_SEARCH_LENGTH = 200;
const SORT_FIELDS = ['id', 'name', 'price', 'stock', 'categoryId'];
const ALLOWED_QUERY_FIELDS = new Set([
    'q',
    'categoryId',
    'isForSale',
    'inStock',
    'sortBy',
    'sortOrder',
    'page',
    'limit'
]);

function parsePositiveInteger(value, defaultValue) {
    if (value === undefined) {
        return defaultValue;
    }
    if (typeof value !== 'string' || !/^[1-9]\d*$/.test(value)) {
        return null;
    }

    const parsed = Number(value);
    return Number.isSafeInteger(parsed) ? parsed : null;
}

function parseProductQuery(query) {
    if (Object.keys(query).some(key => !ALLOWED_QUERY_FIELDS.has(key))) {
        return undefined;
    }

    const q = query.q === undefined ? '' : query.q;
    const categoryId = parsePositiveInteger(query.categoryId);
    const page = parsePositiveInteger(query.page, 1);
    const limit = parsePositiveInteger(query.limit, 10);
    const sortBy = query.sortBy === undefined ? 'id' : query.sortBy;
    const sortOrder = query.sortOrder === undefined ? 'asc' : query.sortOrder;
    const isForSale = query.isForSale === undefined ? 'true' : query.isForSale;
    const inStock = query.inStock;

    if (typeof q !== 'string' || q.length > MAX_SEARCH_LENGTH
        || (query.categoryId !== undefined && categoryId === null)
        || page === null
        || limit === null
        || limit > MAX_LIMIT
        || typeof sortBy !== 'string'
        || !SORT_FIELDS.includes(sortBy)
        || typeof sortOrder !== 'string'
        || !['asc', 'desc'].includes(sortOrder)
        || typeof isForSale !== 'string'
        || !['true', 'false', 'all'].includes(isForSale)
        || (inStock !== undefined && !['true', 'false'].includes(inStock))) {
        return undefined;
    }

    return {
        q: q.trim().toLocaleLowerCase(),
        categoryId,
        isForSale: isForSale === 'all' ? undefined : isForSale === 'true',
        inStock: inStock === undefined ? undefined : inStock === 'true',
        sortBy,
        sortOrder,
        page,
        limit
    };
}

module.exports = {
    MAX_LIMIT,
    parseProductQuery
};
