// Defines validation rules for individual fields
const productFieldValidators = {
    id: value => Number.isInteger(value) && value > 0,
    name: value => typeof value === 'string' && value.trim().length > 0,
    price: value => typeof value === 'number' && Number.isFinite(value) && value >= 0,
    stock: value => Number.isInteger(value) && value >= 0,
    categoryId: value => Number.isInteger(value) && value > 0,
    isForSale: value => typeof value === 'boolean'
};

// Recieves Client data and determines if all fields are required
function isValidProductData(data, requireAllFields = false) {
    if (data === null || typeof data !== 'object' || Array.isArray(data)) {
        return false;
    } // If what the Client sent (data) is empty, not an object, or has duplicate values, return false.

    const fields = Object.keys(data); // The fields sent by the Client
    const allowedFields = Object.keys(productFieldValidators); // The fields that are allowed
    const requiredFields = ['id', 'name', 'price', 'stock', 'categoryId']; // Fields that are
                                        // required to be sent to qualify for full validation.

    if (fields.length === 0 || fields.some(field => !allowedFields.includes(field))) {
        return false;
    } // If what the client sent is empty or incorrect, return false.

    if (requireAllFields && requiredFields.some(field => !Object.prototype.hasOwnProperty.call(data, field))) {
        return false;
    } // If all fields are required AND some of the required fields are missing, return false.

    return fields.every(field => productFieldValidators[field](data[field]));
    // Only returns true if EVERY field of what the client sent is determined to be true.
}

// Specifically for the availability update (isForSale)
function isValidProductAvailabilityData(data) {
    return isValidProductData(data)
        && Object.keys(data).length === 1
        && Object.hasOwn(data, 'isForSale')}
// Validates with the previous function but adds its own value to validate (isForSale)

module.exports = {
    isValidProductData,
    isValidProductAvailabilityData
};