const { onRequest } = require("firebase-functions/v2/https");
const { getPersonData } = require("./scraper");
const cors = require("cors")({ origin: true });

/**
 * Cloud Function to verify person data from TSE Costa Rica.
 * Configured with 2GB RAM and 60s timeout for Puppeteer.
 */
exports.verifyPerson = onRequest({
    memory: "2GiB",
    timeoutSeconds: 60,
    region: "us-central1" // You can change this to your preferred region
}, (req, res) => {
    cors(req, res, async () => {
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
});
