const express = require('express');
const swaggerUi = require('swagger-ui-express');
const YAML = require('yaml');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

// Allow the server to process JSON request bodies
app.use(express.json());

// Load the OpenAPI specification
const openapiDocument = YAML.parse(
    fs.readFileSync(
        path.join(__dirname, 'openapi.yaml'),
        'utf8'
    )
);

// Host Swagger UI
app.use(
    '/api-docs',
    swaggerUi.serve,
    swaggerUi.setup(openapiDocument)
);

// First API endpoint
app.get('/api/health', (req, res) => {
    res.status(200).json({
        status: 'ok',
        message: 'Retail API is running'
    });
});

// Start the server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Swagger UI: http://localhost:${PORT}/api-docs`);
});
