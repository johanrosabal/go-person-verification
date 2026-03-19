const express = require('express');
const cors = require('cors');
const { getPersonData } = require('./scraper');
const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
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
        servers: [
            {
                url: `http://localhost:${PORT}`,
            },
        ],
    },
    apis: ['./server.js'], // Path to the API docs
};

const swaggerDocs = swaggerJsdoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocs));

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
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 person-found:
 *                   type: boolean
 *                 name:
 *                   type: string
 *                 birthDate:
 *                   type: string
 *                 nationality:
 *                   type: string
 *                 age:
 *                   type: string
 *       400:
 *         description: Missing cedula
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
 *       400:
 *         description: Missing cedula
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

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Swagger documentation: http://localhost:${PORT}/api-docs`);
    console.log(`Try: http://localhost:${PORT}/verify?cedula=111540756`);
});
