import { loadCarData } from '../services/dataIngestion.service';
import { predictPrice } from '../services/pricePrediction.service';

const runVerification = () => {
    console.log('Loading car data...');
    loadCarData();

    const testCases = [
        {
            brand: 'Maruti Suzuki',
            model: 'Swift',
            year: 2018,
            kmDriven: 50000,
            fuelType: 'Petrol',
            transmission: 'Manual'
        },
        {
            brand: 'Honda',
            model: 'City',
            year: 2015,
            kmDriven: 70000,
            fuelType: 'Petrol',
            transmission: 'Manual'
        },
        {
            brand: 'Toyota',
            model: 'Innova Crysta',
            year: 2019,
            kmDriven: 60000,
            fuelType: 'Diesel',
            transmission: 'Automatic'
        },
        {
            brand: 'Hyundai',
            model: 'Creta',
            year: 2020,
            kmDriven: 40000,
            fuelType: 'Diesel',
            transmission: 'Manual'
        }
    ];

    console.log('\nRunning Prediction Tests:\n');

    testCases.forEach(test => {
        console.log(`--------------------------------------------------`);
        console.log(`Input: ${test.year} ${test.brand} ${test.model} (${test.kmDriven} km)`);

        const result = predictPrice(test);

        if (result.predictedPrice > 0) {
            console.log(`Predicted Price: ₹${result.predictedPrice.toLocaleString()}`);
            console.log(`Price Range: ₹${result.priceRange.min.toLocaleString()} - ₹${result.priceRange.max.toLocaleString()}`);
            console.log(`Confidence: ${(result.confidenceScore * 100).toFixed(1)}%`);
            console.log(`Based on ${result.similarCarsCount} similar cars.`);
        } else {
            console.log('No prediction available (insufficient data).');
        }
    });
};

runVerification();
