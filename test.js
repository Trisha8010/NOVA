import YahooFinance from 'yahoo-finance2';

const yahooFinance = new YahooFinance();

async function test() {
    try {
        const quote = await yahooFinance.quote('AAPL');
        console.log(quote);
    } catch (err) {
        console.error('Error:', err);
    }
}

test();