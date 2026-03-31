const puppeteer = require('puppeteer');

/**
 * Scrapes the TSE website to find a person's name by their ID (cédula).
 * @param {string} cedula The ID to search for.
 * @returns {Promise<{ personFound: boolean, name?: string, error?: string }>}
 */
async function getPersonData(cedula) {
    let browser;
    try {
        browser = await puppeteer.launch({
            headless: "new",
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        });
        const page = await browser.newPage();

        // 1. Visit the search page
        await page.goto('https://servicioselectorales.tse.go.cr/chc/consulta_cedula.aspx', {
            waitUntil: 'networkidle2'
        });

        // 2. Digitize the ID
        await page.waitForSelector('#txtcedula');
        await page.type('#txtcedula', cedula);

        // 3. Click the "Consultar" button and wait for navigation
        await Promise.all([
            page.click('#btnConsultaCedula'),
            page.waitForNavigation({ waitUntil: 'networkidle2' }),
        ]);

        // 4. Check if we are on the results page
        const currentUrl = page.url();
        if (currentUrl.includes('resultado_persona.aspx')) {
            // Extract the name, birth date and nationality
            const data = await page.evaluate(() => {
                const name = document.querySelector('#lblnombrecompleto')?.textContent?.trim();
                const birthDate = document.querySelector('#lblfechaNacimiento')?.textContent?.trim();
                const nationality = document.querySelector('#lblnacionalidad')?.textContent?.trim();
                const age = document.querySelector('#lbledad')?.textContent?.trim();
                
                return {
                    name,
                    birthDate,
                    nationality,
                    age
                };
            });
            
            return {
                personFound: true,
                ...data
            };
        } else {
            // Check if there was an error message (e.g. invalid ID)
            // Sometimes it stays on the same page or goes to an error page
            return {
                personFound: false,
                error: "Person not found or invalid ID"
            };
        }
    } catch (error) {
        console.error('Error during scraping:', error);
        return {
            personFound: false,
            error: error.message
        };
    } finally {
        if (browser) {
            await browser.close();
        }
    }
}

async function translateText(text) {
    let browser;
    try {
        browser = await puppeteer.launch({
            headless: "new",
            args: [
                '--no-sandbox',
                '--disable-setuid-sandbox'
            ]
        });
        const page = await browser.newPage();

        // 1. Visit Google Translate
        await page.goto('https://translate.google.com/?hl=es&sl=es&tl=en&op=translate', {
            waitUntil: 'networkidle2',
            timeout: 60000
        });

        // 2. Type text into the source textarea
        await page.waitForSelector('textarea.er8xn');
        await page.type('textarea.er8xn', text);

        // 3. Wait for translation to appear
        await page.waitForSelector('span.ryNqvb');

        // 4. Extract translated segments
        const translatedText = await page.evaluate(() => {
            const segments = Array.from(document.querySelectorAll('span.ryNqvb'));
            return segments.map(s => s.textContent).join(' ');
        });

        return {
            originalText: text,
            translatedText: translatedText
        };
    } catch (error) {
        console.error('Error during translation:', error);
        return {
            error: error.message
        };
    } finally {
        if (browser) {
            await browser.close();
        }
    }
}

module.exports = { getPersonData, translateText };
