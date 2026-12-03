function isValidCategoryData(data) {
    return data !== null
        && typeof data === 'object'
        && !Array.isArray(data)
        && Object.keys(data).length === 1
        && Object.prototype.hasOwnProperty.call(data, 'name')
        && typeof data.name === 'string'
        && data.name.trim().length > 0;
}

module.exports = {
    isValidCategoryData
};
