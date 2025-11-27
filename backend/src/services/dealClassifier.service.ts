import { KNN, DataPoint } from '../utils/algorithms/knn';
import { getCarData, CarRecord } from './dataIngestion.service';
import { logger } from '../utils/logger';

export interface DealClassificationInput {
    brand: string;
    model: string;
    year: number;
    kmDriven: number;
    price: number;
}

export interface DealClassificationResult {
    classification: 'Great Deal' | 'Fair Deal' | 'Overpriced' | 'Unknown';
    marketAverage: number;
    differencePercentage: number;
    confidenceScore: number;
    similarCarsCount: number;
}

export const classifyDeal = (input: DealClassificationInput): DealClassificationResult => {
    const allCars = getCarData();

    // 1. Filter candidates (Same Brand, Similar Model)
    // We need a pool of relevant cars to train our KNN on the fly
    const candidates = allCars.filter(car =>
        car.brand.toLowerCase() === input.brand.toLowerCase() &&
        (car.model.toLowerCase().includes(input.model.toLowerCase()) || input.model.toLowerCase().includes(car.model.toLowerCase()))
    );

    if (candidates.length < 3) {
        return {
            classification: 'Unknown',
            marketAverage: 0,
            differencePercentage: 0,
            confidenceScore: 0,
            similarCarsCount: candidates.length
        };
    }

    // 2. Prepare Data for KNN
    // Features: [Year, KmDriven]
    // We normalize these features to ensure fair distance calculation
    // Year: 0-20 scale (approx), Km: 0-200k scale
    // Simple normalization: Year/1, Km/10000

    const trainData: DataPoint[] = candidates.map(car => ({
        features: [car.year, car.kmDriven / 10000],
        price: car.askPrice, // Store price as extra data, not a feature
        label: 'Car' // Dummy label
    }));

    // 3. Initialize and Train KNN
    const knn = new KNN(10, 'euclidean');
    knn.train(trainData);

    // 4. Find Neighbors
    const inputFeatures = [input.year, input.kmDriven / 10000];
    const { neighbors } = knn.predict(inputFeatures);

    if (neighbors.length === 0) {
        return {
            classification: 'Unknown',
            marketAverage: 0,
            differencePercentage: 0,
            confidenceScore: 0,
            similarCarsCount: 0
        };
    }

    // 5. Calculate Market Average from Neighbors
    const sumPrice = neighbors.reduce((sum, n) => sum + n.price, 0);
    const marketAverage = Math.round(sumPrice / neighbors.length);

    // 6. Classify
    const diffPercent = ((input.price - marketAverage) / marketAverage) * 100;

    let classification: DealClassificationResult['classification'] = 'Fair Deal';

    if (diffPercent < -5) {
        classification = 'Great Deal';
    } else if (diffPercent > 5) {
        classification = 'Overpriced';
    }

    // Confidence based on number of neighbors found (max 10)
    const confidenceScore = Math.min(neighbors.length / 10, 1);

    return {
        classification,
        marketAverage,
        differencePercentage: parseFloat(diffPercent.toFixed(2)),
        confidenceScore,
        similarCarsCount: neighbors.length
    };
};
