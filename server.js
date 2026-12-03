const express = require('express');
const swaggerUi = require('swagger-ui-express');
const path = require('path');
const createHttpError = require('./utils/httpError');
const productRoutes = require('./routes/productRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const saleRoutes = require('./routes/saleRoutes');
const cartRoutes = require('./routes/cartRoutes');

const app = express();
const PORT = 3000;

app.use(express.json());

// Reference every API path
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/sales', saleRoutes);
app.use('/api/cart', cartRoutes);

app.get('/', (req, res) => {
    return res.sendFile(path.join(__dirname, 'index.html'));
});
app.use('/src', express.static(path.join(__dirname, 'src')));

app.get('/openapi.yaml', (req, res) => {
    return res.sendFile(path.join(__dirname, 'openapi.yaml')); // Define OG file
});
app.use('/openapi', express.static(path.join(__dirname, 'openapi')));

// Host Swagger UI
app.use(
    '/api-docs',
    swaggerUi.serve,
    swaggerUi.setup(null, {
        swaggerOptions: {
            url: '/openapi.yaml',
            tryItOutEnabled: true
        }
    })
);

app.use((req, res, next) => {
    next(createHttpError(404, 'Route not found.'));
});

app.use((err, req, res, next) => {
    if (res.headersSent) {
        return next(err);
    }

    const candidateStatus = err.statusCode || err.status;
    const statusCode = Number.isInteger(candidateStatus)
        && candidateStatus >= 400
        && candidateStatus < 600
        ? candidateStatus
        : 500;

    if (statusCode >= 500) {
        console.error(err);
    }

    const message = statusCode >= 500
        ? 'Internal server error.'
        : err.message || 'Request failed.';

    return res.status(statusCode).json({ message });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Swagger UI: http://localhost:${PORT}/api-docs`);
});