const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');
const { getPersonData, translateText } = require('./scraper');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Swagger configuration
const swaggerOptions = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Multi-Utility API',
            version: '1.1.0',
            description: 'API to verify person data from TSE Costa Rica and translate text via Google Translate',
        },
        servers: [
            {
                url: `http://localhost:${PORT}`,
            },
        ],
    },
    apis: [__filename], // Use __filename to point to the current file annotations
};

const swaggerDocs = swaggerJsdoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocs));

/**
 * @openapi
 * /verify:
 *   get:
 *     summary: Verify person by ID (cedula)
 *     tags: [Verification]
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
 *     tags: [Verification]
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
        
        // Match the user's requested output format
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

/**
 * @openapi
 * /translate:
 *   get:
 *     summary: Translate text from Spanish to English
 *     tags: [Translation]
 *     parameters:
 *       - in: query
 *         name: text
 *         schema:
 *           type: string
 *         required: true
 *         description: The text to translate
 *     responses:
 *       200:
 *         description: Translated text
 *   post:
 *     summary: Translate text from Spanish to English
 *     tags: [Translation]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               text:
 *                 type: string
 *     responses:
 *       200:
 *         description: Translated text
 */
app.all('/translate', async (req, res) => {
    const text = req.query.text || req.body.text;

    if (!text) {
        return res.status(400).json({
            "error": "Text is required"
        });
    }

    try {
        const result = await translateText(text);
        res.json(result);
    } catch (error) {
        res.status(500).json({
            "error": error.message
        });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Swagger documentation: http://localhost:${PORT}/api-docs`);
    console.log(`Try: http://localhost:${PORT}/verify?cedula=111540756`);
});
