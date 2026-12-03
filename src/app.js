const PRODUCT_ENDPOINT = '/api/products';
const CATEGORY_ENDPOINT = '/api/categories';
const CART_ENDPOINT = '/api/cart/calculate';
const CHECKOUT_ENDPOINT = '/api/cart/checkout';

const productList = document.querySelector('#product-list');
const productStatus = document.querySelector('#product-status');
const retryButton = document.querySelector('#retry-load');
const searchInput = document.querySelector('#product-search');
const categoryFilter = document.querySelector('#category-filter');
const categoryStatus = document.querySelector('#category-status');
const availabilityFilter = document.querySelector('#availability-filter');
const inStockInput = document.querySelector('#in-stock');
const sortByInput = document.querySelector('#sort-by');
const sortOrderInput = document.querySelector('#sort-order');
const pageSizeInput = document.querySelector('#page-size');
const previousPageButton = document.querySelector('#previous-page');
const nextPageButton = document.querySelector('#next-page');
const pageStatus = document.querySelector('#page-status');
const cartItems = document.querySelector('#cart-items');
const cartStatus = document.querySelector('#cart-status');
const cartCount = document.querySelector('#cart-count');
const subtotalOutput = document.querySelector('#subtotal');
const discountOutput = document.querySelector('#discount');
const totalOutput = document.querySelector('#total-price');
const paymentInput = document.querySelector('#payment-amount');
const paymentMessage = document.querySelector('#payment-message');
const changeOutput = document.querySelector('#change-amount');
const checkoutButton = document.querySelector('#calculate-change');

const currency = new Intl.NumberFormat('th-TH', {
    style: 'currency',
    currency: 'THB'
});

let products = [];
let currentPage = 1;
let totalPages = 0;
let productRequestId = 0;
let cartRequestId = 0;
let cartTotal = 0;
let checkoutInProgress = false;
let searchTimeout;
const productsById = new Map();
const cart = new Map();

function formatPrice(amount) {
    return currency.format(amount);
}

function updatePageControls() {
    pageStatus.textContent = totalPages === 0
        ? 'Page 0 of 0'
        : `Page ${currentPage} of ${totalPages}`;
    previousPageButton.disabled = currentPage <= 1;
    nextPageButton.disabled = totalPages === 0 || currentPage >= totalPages;
}

async function loadProducts() {
    const requestId = ++productRequestId;
    const params = new URLSearchParams({
        page: String(currentPage),
        limit: pageSizeInput.value,
        isForSale: availabilityFilter.value,
        sortBy: sortByInput.value,
        sortOrder: sortOrderInput.value
    });
    const query = searchInput.value.trim();

    if (query) {
        params.set('q', query);
    }
    if (categoryFilter.value) {
        params.set('categoryId', categoryFilter.value);
    }
    if (inStockInput.checked) {
        params.set('inStock', 'true');
    }

    productStatus.textContent = 'Loading products...';
    retryButton.hidden = true;
    previousPageButton.disabled = true;
    nextPageButton.disabled = true;

    try {
        const response = await fetch(`${PRODUCT_ENDPOINT}?${params}`);
        const body = await response.json();
        if (!response.ok) {
            throw new Error(body.message || `Request failed (${response.status}).`);
        }
        if (!body || !Array.isArray(body.data) || !body.pagination
            || !Number.isInteger(body.pagination.filteredCount)
            || !Number.isInteger(body.pagination.totalPages)) {
            throw new Error('The products endpoint returned an unexpected response.');
        }
        if (requestId !== productRequestId) {
            return;
        }

        products = body.data;
        totalPages = body.pagination.totalPages;
        for (const product of products) {
            productsById.set(product.id, product);
        }

        renderProducts();
        const { filteredCount } = body.pagination;
        if (filteredCount === 0) {
            productStatus.textContent = 'No products match your filters.';
        } else {
            const firstResult = (currentPage - 1) * body.pagination.limit + 1;
            const lastResult = Math.min(firstResult + products.length - 1, filteredCount);
            productStatus.textContent = `Showing ${firstResult}–${lastResult} of ${filteredCount} products`;
        }
        updatePageControls();
    } catch (error) {
        if (requestId !== productRequestId) {
            return;
        }
        productStatus.textContent = `Unable to load products: ${error.message}`;
        productList.replaceChildren();
        retryButton.hidden = false;
        updatePageControls();
    }
}

function renderProducts() {
    productList.replaceChildren();
    for (const product of products) {
        const item = document.createElement('li');
        item.className = 'product-card';

        const name = document.createElement('h3');
        name.textContent = product.name;
        const id = document.createElement('p');
        id.className = 'muted';
        id.textContent = `Product #${product.id}`;
        const price = document.createElement('p');
        price.textContent = formatPrice(product.price);
        const stock = document.createElement('p');
        stock.className = 'muted';
        stock.textContent = product.stock > 0 ? `${product.stock} in stock` : 'Out of stock';
        const addButton = document.createElement('button');
        addButton.type = 'button';
        addButton.dataset.addId = String(product.id);
        addButton.textContent = product.stock > 0 ? 'Add to cart' : 'Out of stock';
        addButton.disabled = product.stock < 1;

        item.append(name, id, price, stock, addButton);
        productList.append(item);
    }
}

async function loadCategories() {
    try {
        const response = await fetch(CATEGORY_ENDPOINT);
        const categories = await response.json();
        if (!response.ok) {
            throw new Error(categories.message || `Request failed (${response.status}).`);
        }
        if (!Array.isArray(categories)) {
            throw new Error('The categories endpoint returned an unexpected response.');
        }

        for (const category of categories) {
            const option = document.createElement('option');
            option.value = String(category.id);
            option.textContent = category.name;
            categoryFilter.append(option);
        }
        categoryStatus.textContent = '';
    } catch (error) {
        categoryStatus.textContent = `Unable to load categories: ${error.message}`;
    }
}

function renderCartItems(items, hasCurrentPrices) {
    cartItems.replaceChildren();
    for (const line of items) {
        const product = productsById.get(line.productId);
        const item = document.createElement('li');
        item.className = 'cart-item';
        const label = document.createElement('span');
        const productName = product ? product.name : `Product #${line.productId}`;
        label.textContent = hasCurrentPrices
            ? `${line.name} × ${line.quantity} — ${formatPrice(line.lineTotal)}`
            : `${productName} × ${line.quantity}`;

        const removeButton = document.createElement('button');
        removeButton.type = 'button';
        removeButton.dataset.removeId = String(line.productId);
        removeButton.setAttribute('aria-label', `Remove one ${productName} from cart`);
        removeButton.textContent = '−';

        const stock = hasCurrentPrices ? line.stock : product && product.stock;
        const addButton = document.createElement('button');
        addButton.type = 'button';
        addButton.dataset.addId = String(line.productId);
        addButton.setAttribute('aria-label', `Add one more ${productName}`);
        addButton.textContent = '+';
        addButton.disabled = stock === undefined || line.quantity >= stock;

        item.append(label, removeButton, addButton);
        cartItems.append(item);
    }
}

function updateCartTotals(subtotal, discount, total) {
    subtotalOutput.textContent = formatPrice(subtotal);
    discountOutput.textContent = formatPrice(discount);
    totalOutput.textContent = formatPrice(total);
}

async function renderCart() {
    const requestId = ++cartRequestId;
    const itemCount = Array.from(cart.values()).reduce((sum, quantity) => sum + quantity, 0);
    cartCount.textContent = String(itemCount);

    if (cart.size === 0) {
        cartTotal = 0;
        cartStatus.textContent = '';
        renderCartItems([], true);
        updateCartTotals(0, 0, 0);
        return;
    }

    cartTotal = null;
    cartStatus.textContent = 'Checking stock and calculating totals...';
    updateCartTotals(0, 0, 0);

    try {
        const response = await fetch(CART_ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                items: Array.from(cart, ([productId, quantity]) => ({ productId, quantity }))
            })
        });
        const body = await response.json();
        if (!response.ok) {
            throw new Error(body.message || `Request failed (${response.status}).`);
        }
        if (!body || !Array.isArray(body.items)
            || !Number.isFinite(body.subtotal)
            || !Number.isFinite(body.discount)
            || !Number.isFinite(body.total)) {
            throw new Error('The cart endpoint returned an unexpected response.');
        }
        if (requestId !== cartRequestId) {
            return;
        }

        cartTotal = body.total;
        cartStatus.textContent = '';
        renderCartItems(body.items, true);
        updateCartTotals(body.subtotal, body.discount, body.total);
    } catch (error) {
        if (requestId !== cartRequestId) {
            return;
        }
        cartTotal = null;
        cartStatus.textContent = `Unable to validate cart: ${error.message}`;
        const localItems = Array.from(cart, ([productId, quantity]) => ({ productId, quantity }));
        renderCartItems(localItems, false);
    }
}

function resetPaymentFeedback() {
    paymentMessage.textContent = '';
    changeOutput.textContent = formatPrice(0);
}

function addToCart(productId) {
    if (checkoutInProgress) {
        return;
    }

    const product = productsById.get(productId);
    const quantity = cart.get(productId) || 0;
    if (!product || quantity >= product.stock) {
        return;
    }

    cart.set(productId, quantity + 1);
    resetPaymentFeedback();
    renderCart();
}

function reloadFromFirstPage() {
    currentPage = 1;
    loadProducts();
}

productList.addEventListener('click', event => {
    const button = event.target.closest('button[data-add-id]');
    if (button) {
        addToCart(Number(button.dataset.addId));
    }
});

cartItems.addEventListener('click', event => {
    if (checkoutInProgress) {
        return;
    }

    const button = event.target.closest('button');
    if (!button) {
        return;
    }

    const productId = Number(button.dataset.removeId || button.dataset.addId);
    if (button.hasAttribute('data-remove-id')) {
        const quantity = (cart.get(productId) || 0) - 1;
        if (quantity > 0) {
            cart.set(productId, quantity);
        } else {
            cart.delete(productId);
        }
        resetPaymentFeedback();
        renderCart();
    } else if (button.hasAttribute('data-add-id')) {
        addToCart(productId);
    }
});

searchInput.addEventListener('input', () => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(reloadFromFirstPage, 250);
});
categoryFilter.addEventListener('change', reloadFromFirstPage);
availabilityFilter.addEventListener('change', reloadFromFirstPage);
inStockInput.addEventListener('change', reloadFromFirstPage);
sortByInput.addEventListener('change', reloadFromFirstPage);
sortOrderInput.addEventListener('change', reloadFromFirstPage);
pageSizeInput.addEventListener('change', reloadFromFirstPage);
previousPageButton.addEventListener('click', () => {
    if (currentPage > 1) {
        currentPage -= 1;
        loadProducts();
    }
});
nextPageButton.addEventListener('click', () => {
    if (currentPage < totalPages) {
        currentPage += 1;
        loadProducts();
    }
});
retryButton.addEventListener('click', loadProducts);

checkoutButton.addEventListener('click', async () => {
    const amountPaid = Number(paymentInput.value);

    if (paymentInput.value.trim() === '' || !Number.isFinite(amountPaid) || amountPaid < 0) {
        paymentMessage.textContent = 'Enter a valid payment amount.';
        changeOutput.textContent = formatPrice(0);
        return;
    }
    if (cart.size === 0) {
        paymentMessage.textContent = 'Add a product to the cart before calculating change.';
        changeOutput.textContent = formatPrice(0);
        return;
    }
    if (cartTotal === null) {
        paymentMessage.textContent = 'Wait for the cart to be validated before calculating change.';
        changeOutput.textContent = formatPrice(0);
        return;
    }
    checkoutInProgress = true;
    checkoutButton.disabled = true;
    paymentMessage.textContent = 'Processing payment...';

    try {
        const response = await fetch(CHECKOUT_ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                items: Array.from(cart, ([productId, quantity]) => ({ productId, quantity })),
                amountPaid
            })
        });
        const body = await response.json();
        if (!response.ok) {
            throw new Error(body.message || `Request failed (${response.status}).`);
        }
        if (!body.payment || typeof body.payment.paid !== 'boolean') {
            throw new Error('The checkout endpoint returned an unexpected response.');
        }
        if (!body.payment.paid) {
            paymentMessage.textContent = `Payment is short by ${formatPrice(body.payment.shortfall)}. No stock was deducted.`;
            changeOutput.textContent = formatPrice(0);
            return;
        }
        if (!Number.isFinite(body.payment.change)) {
            throw new Error('The checkout endpoint returned an invalid change amount.');
        }

        cart.clear();
        await renderCart();
        changeOutput.textContent = formatPrice(body.payment.change);
        paymentMessage.textContent = 'Payment successful. Product stock has been updated.';
        paymentInput.value = '';
        await loadProducts();
    } catch (error) {
        paymentMessage.textContent = `Unable to complete payment: ${error.message}`;
        changeOutput.textContent = formatPrice(0);
        await loadProducts();
        await renderCart();
    } finally {
        checkoutInProgress = false;
        checkoutButton.disabled = false;
    }
});

renderCart();
loadCategories();
loadProducts();