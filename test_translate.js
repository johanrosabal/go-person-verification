const { translateText } = require('./functions/scraper');

async function test() {
    const text = 'Hola mundo, ¿cómo estás hoy?';
    console.log(`Testing translation with: "${text}"`);
    try {
        const result = await translateText(text);
        console.log('Result:', JSON.stringify(result, null, 2));
        
        if (result.translatedText) {
            console.log('✅ Test Passed: Translation successful');
        } else {
            console.error('❌ Test Failed:', result.error || 'Unknown error');
        }
    } catch (error) {
        console.error('❌ Test Error:', error.message);
    }
}

test();
