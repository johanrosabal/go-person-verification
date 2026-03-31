const { onRequest } = require("firebase-functions/v2/https");
const express = require("express");
const cors = require("cors");
const swaggerUi = require("swagger-ui-express");
const swaggerJsdoc = require("swagger-jsdoc");
const { getPersonData } = require("./scraper");

const app = express();

// Middleware
app.use(cors({ origin: true }));
app.use(express.json());

// Swagger configuration
const swaggerOptions = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Person Verification API',
            version: '1.0.0',
            description: 'API to verify person data from TSE Costa Rica',
        },
        // We leave servers empty or dynamic for Cloud Functions
    },
    apis: [__filename], // Path to the API docs (this file)
};

const swaggerDocs = swaggerJsdoc(swaggerOptions);

/**
 * @openapi
 * /verify:
 *   get:
 *     summary: Verify person by ID (cedula)
 *     parameters:
 *       - in: query
 *         name: cedula
 *         schema:
 *           type: string
 *         required: true
 *         description: The ID (cedula) of the person (9 digits)
 *     responses:
 *       200:
 *         description: Person data found
 *   post:
 *     summary: Verify person by ID (cedula)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               cedula:
 *                 type: string
 *     responses:
 *       200:
 *         description: Person data found
 */
app.all('/verify', async (req, res) => {
    const cedula = req.query.cedula || req.body.cedula;

    if (!cedula) {
        return res.status(400).json({
            "person-found": false,
            "error": "Cedula is required"
        });
    }

    try {
        const result = await getPersonData(cedula);
        res.json({
            "person-found": result.personFound,
            "name": result.name || null,
            "birth-date": result.birthDate || null,
            "nationality": result.nationality || null,
            "age": result.age || null
        });
    } catch (error) {
        res.status(500).json({
            "person-found": false,
            "error": error.message
        });
    }
});

// Serve Swagger at root
app.use('/', swaggerUi.serve, swaggerUi.setup(swaggerDocs));

// Export the Express app as a single Cloud Function
exports.api = onRequest({
    memory: "2GiB",
    timeoutSeconds: 60,
    region: "us-central1"
}, app);
