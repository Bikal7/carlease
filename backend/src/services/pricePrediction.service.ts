import { getCarData, CarRecord } from './dataIngestion.service';
import { logger } from '../utils/logger';

export interface PredictionInput {
    brand: string;
    model: string;
    year: number;
    kmDriven: number;
    fuelType?: string;
    transmission?: string;
}

export interface PredictionResult {
    predictedPrice: number;
    priceRange: {
        min: number;
        max: number;
    };
    confidenceScore: number; // 0 to 1
    similarCarsCount: number;
}

export const predictPrice = (input: PredictionInput): PredictionResult => {
    const allCars = getCarData();

    // 1. Filter by hard constraints (Brand is mandatory, Model is highly recommended)
    let candidates = allCars.filter(car =>
        car.brand.toLowerCase() === input.brand.toLowerCase()
    );

    // If model is provided, try to filter by it. If too few results, relax this constraint later?
    // For now, let's keep it strict but allow partial matches if exact fails
    const modelCandidates = candidates.filter(car =>
        car.model.toLowerCase().includes(input.model.toLowerCase()) ||
        input.model.toLowerCase().includes(car.model.toLowerCase())
    );

    if (modelCandidates.length > 0) {
        candidates = modelCandidates;
    }

    // Filter by Fuel Type and Transmission if provided
    if (input.fuelType) {
        const fuelCandidates = candidates.filter(car =>
            car.fuelType.toLowerCase() === input.fuelType?.toLowerCase()
        );
        if (fuelCandidates.length > 5) candidates = fuelCandidates;
    }

    if (input.transmission) {
        const transCandidates = candidates.filter(car =>
            car.transmission.toLowerCase() === input.transmission?.toLowerCase()
        );
        if (transCandidates.length > 5) candidates = transCandidates;
    }

    if (candidates.length === 0) {
        return {
            predictedPrice: 0,
            priceRange: { min: 0, max: 0 },
            confidenceScore: 0,
            similarCarsCount: 0,
        };
    }

    // 2. Calculate Similarity Scores (KNN)
    // We want to find cars with similar Year and KmDriven
    const scoredCandidates = candidates.map(car => {
        let score = 0;

        // Year similarity (Max 50 points)
        // 10 points deducted per year difference
        const yearDiff = Math.abs(car.year - input.year);
        const yearScore = Math.max(0, 50 - (yearDiff * 10));
        score += yearScore;

        // Km similarity (Max 30 points)
        // 1 point deducted per 5000km difference
        const kmDiff = Math.abs(car.kmDriven - input.kmDriven);
        const kmScore = Math.max(0, 30 - (kmDiff / 5000));
        score += kmScore;

        // Bonus for exact model match (Max 20 points)
        if (car.model.toLowerCase() === input.model.toLowerCase()) {
            score += 20;
        }

        return { car, score };
    });

    // 3. Sort by score and take top K
    scoredCandidates.sort((a, b) => b.score - a.score);

    const K = 10;
    const topK = scoredCandidates.slice(0, K);

    // Filter out low quality matches if we have enough good ones
    const goodMatches = topK.filter(item => item.score > 40);
    const finalMatches = goodMatches.length > 3 ? goodMatches : topK;

    if (finalMatches.length === 0) {
        return {
            predictedPrice: 0,
            priceRange: { min: 0, max: 0 },
            confidenceScore: 0,
            similarCarsCount: 0,
        };
    }

    // 4. Calculate Weighted Average Price
    let totalScore = 0;
    let weightedPriceSum = 0;
    const prices: number[] = [];

    finalMatches.forEach(item => {
        totalScore += item.score;
        weightedPriceSum += item.car.askPrice * item.score;
        prices.push(item.car.askPrice);
    });

    const predictedPrice = Math.round(weightedPriceSum / totalScore);

    // Calculate range (min/max of the top matches)
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);

    // Confidence score based on average similarity score and number of samples
    const avgScore = totalScore / finalMatches.length;
    const confidenceScore = Math.min((avgScore / 100) * (Math.min(finalMatches.length, 10) / 10), 1);

    return {
        predictedPrice,
        priceRange: { min: minPrice, max: maxPrice },
        confidenceScore: parseFloat(confidenceScore.toFixed(2)),
        similarCarsCount: finalMatches.length,
    };
};
