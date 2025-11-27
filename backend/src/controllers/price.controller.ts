import { Request, Response } from 'express';
import { PriceRecommendationInput } from '../validations/price.validation';
import { logger } from '../utils/logger';
import { predictPrice } from '../services/pricePrediction.service';

/**
 * @desc    Get price recommendation for a car
 * @route   POST /api/price/recommend
 * @access  Public
 */
export const recommendPrice = async (
  req: Request<{}, {}, PriceRecommendationInput>,
  res: Response
) => {
  try {
    const { carAge, kmRun, brand, model, purchasePrice, marketAvailability } = req.body;

    // Log the request
    logger.info('Price recommendation request', {
      carAge,
      kmRun,
      brand,
      model,
      purchasePrice,
      marketAvailability,
    });

    // Calculate depreciation based on purchase price and car age
    const basePrice = purchasePrice || 20000;
    const depreciationRate = 0.15; // 15% depreciation per year
    const kmRate = 0.1; // 10% reduction per 100,000 km

    const years = Math.min(carAge, 10); // Cap at 10 years for calculation
    const kmFactor = Math.min(kmRun / 100000, 5) * kmRate; // Cap at 500,000 km for calculation

    let recommendedPrice =
      basePrice * Math.pow(1 - depreciationRate, years) * (1 - kmFactor);

    // Adjust price based on market availability
    const marketMultipliers = {
      'very common': 0.9,
      common: 1.0,
      rare: 1.2,
      'very rare': 1.5,
    };

    let finalPrice =
      recommendedPrice * (marketMultipliers[marketAvailability] || 1.0);

    // Ensure the final price doesn't exceed the purchase price
    if (finalPrice > purchasePrice) {
      finalPrice = purchasePrice * 0.95; // Apply 5% depreciation if calculated price is higher than purchase price
    }

    const roundedPrice = Math.round(finalPrice);

    const response = {
      recommendedPrice: roundedPrice,
      currency: 'NPR',
      parameters: {
        carAge,
        kmRun,
        brand,
        model,
        purchasePrice,
        marketAvailability,
      },
      calculationDetails: {
        basePrice,
        depreciationRate,
        kmRate,
        yearsUsedInCalculation: years,
        kmFactor,
        marketMultiplier: marketMultipliers[marketAvailability] || 1.0,
      },
      timestamp: new Date().toISOString(),
    };

    logger.info('Price recommendation generated', { recommendedPrice: roundedPrice });

    res.status(200).json({
      status: 'success',
      data: response,
    });
  } catch (error) {
    logger.error('Error in recommendPrice controller', { error });
    throw error; // Let the error handler middleware handle it
  }
};

/**
 * @desc    Predict car price based on historical data (KNN)
 * @route   POST /api/price/predict
 * @access  Public
 */
export const predictCarPrice = async (req: Request, res: Response) => {
  try {
    const { brand, model, year, kmDriven, fuelType, transmission } = req.body;

    if (!brand || !model || !year || !kmDriven) {
      return res.status(400).json({
        status: 'error',
        message: 'Missing required fields: brand, model, year, kmDriven',
      });
    }

    const prediction = predictPrice({
      brand,
      model,
      year: Number(year),
      kmDriven: Number(kmDriven),
      fuelType,
      transmission,
    });

    logger.info('Price prediction generated', {
      input: { brand, model, year },
      prediction
    });

    res.status(200).json({
      status: 'success',
      data: prediction,
    });
  } catch (error) {
    logger.error('Error in predictCarPrice controller', { error });
    res.status(500).json({
      status: 'error',
      message: 'Internal server error during price prediction',
    });
  }
};
