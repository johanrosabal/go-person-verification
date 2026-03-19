const { getPersonData } = require('./scraper');

async function test() {
    console.log('Testing with ID: 111540756');
    try {
        const result = await getPersonData('111540756');
        console.log('Result:', JSON.stringify(result, null, 2));
        
        if (result.personFound && result.name) {
            console.log('✅ Test Passed: Name found correctly');
            console.log(`🎂 Birth Date: ${result.birthDate}`);
            console.log(`🇨🇷 Nationality: ${result.nationality}`);
            console.log(`⏳ Age: ${result.age}`);
        } else {
            console.error('❌ Test Failed:', result.error || 'Unknown error');
        }
    } catch (error) {
        console.error('❌ Test Error:', error.message);
    }
}

test();
