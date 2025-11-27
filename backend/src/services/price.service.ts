import { PriceRecommendationInput } from '../validations/price.validation';
import PriceRecommendation, { IPriceRecommendation } from '../models/priceRecommendation.model';
import { logger } from '../utils/logger';
import { FilterQuery, QueryOptions, UpdateQuery } from 'mongoose';

type CreatePriceRecommendationInput = Omit<IPriceRecommendation, keyof Document>;

/**
 * Calculate the recommended price for a car
 */
export const calculateRecommendedPrice = (input: PriceRecommendationInput): number => {
  const { carAge, kmRun, purchasePrice, marketAvailability } = input;
  
  // Calculate depreciation based on purchase price and car age
  const basePrice = purchasePrice || 20000;
  const depreciationRate = 0.15; // 15% depreciation per year
  const kmRate = 0.1; // 10% reduction per 100,000 km

  const years = Math.min(carAge, 10); // Cap at 10 years for calculation
  const kmFactor = Math.min(kmRun / 100000, 5) * kmRate; // Cap at 500,000 km for calculation

  let recommendedPrice = basePrice * Math.pow(1 - depreciationRate, years) * (1 - kmFactor);

  // Adjust price based on market availability
  const marketMultipliers = {
    'very common': 0.9,
    'common': 1.0,
    'rare': 1.2,
    'very rare': 1.5,
  };

  let finalPrice = recommendedPrice * (marketMultipliers[marketAvailability] || 1.0);

  // Ensure the final price doesn't exceed the purchase price
  if (finalPrice > purchasePrice) {
    finalPrice = purchasePrice * 0.95; // Apply 5% depreciation if calculated price is higher than purchase price
  }

  return Math.round(finalPrice);
};

/**
 * Create a new price recommendation
 */
export const createPriceRecommendation = async (
  input: PriceRecommendationInput
): Promise<IPriceRecommendation> => {
  try {
    const { carAge, kmRun, brand, model, purchasePrice, marketAvailability } = input;
    
    const recommendedPrice = calculateRecommendedPrice(input);
    
    const priceRecommendation = await PriceRecommendation.create({
      carAge,
      kmRun,
      brand,
      model,
      purchasePrice,
      marketAvailability,
      recommendedPrice,
      calculationDetails: {
        basePrice: purchasePrice || 20000,
        depreciationRate: 0.15,
        kmRate: 0.1,
        yearsUsedInCalculation: Math.min(carAge, 10),
        kmFactor: Math.min(kmRun / 100000, 5) * 0.1,
        marketMultiplier: {
          'very common': 0.9,
          'common': 1.0,
          'rare': 1.2,
          'very rare': 1.5,
        }[marketAvailability] || 1.0,
      },
    });

    logger.info(`Created price recommendation with ID: ${priceRecommendation._id}`);
    
    return priceRecommendation;
  } catch (error) {
    logger.error('Error creating price recommendation', { error });
    throw error;
  }
};

/**
 * Find a price recommendation by ID
 */
export const findPriceRecommendationById = async (
  id: string
): Promise<IPriceRecommendation | null> => {
  try {
    return await PriceRecommendation.findById(id).lean();
  } catch (error) {
    logger.error(`Error finding price recommendation with ID: ${id}`, { error });
    throw error;
  }
};

/**
 * Find all price recommendations with filtering and pagination
 */
export const findPriceRecommendations = async (
  query: FilterQuery<IPriceRecommendation> = {},
  options: QueryOptions = {}
): Promise<{ data: IPriceRecommendation[]; total: number }> => {
  try {
    const [data, total] = await Promise.all([
      PriceRecommendation.find(query, null, {
        sort: { createdAt: -1 },
        ...options,
      }).lean(),
      PriceRecommendation.countDocuments(query),
    ]);

    return { data, total };
  } catch (error) {
    logger.error('Error finding price recommendations', { error });
    throw error;
  }
};

/**
 * Update a price recommendation
 */
export const updatePriceRecommendation = async (
  id: string,
  update: UpdateQuery<IPriceRecommendation>
): Promise<IPriceRecommendation | null> => {
  try {
    const updated = await PriceRecommendation.findByIdAndUpdate(
      id,
      { $set: update },
      { new: true, runValidators: true }
    );

    if (updated) {
      logger.info(`Updated price recommendation with ID: ${id}`);
    }

    return updated;
  } catch (error) {
    logger.error(`Error updating price recommendation with ID: ${id}`, { error });
    throw error;
  }
};

/**
 * Delete a price recommendation
 */
export const deletePriceRecommendation = async (id: string): Promise<boolean> => {
  try {
    const result = await PriceRecommendation.deleteOne({ _id: id });
    const success = result.deletedCount > 0;
    
    if (success) {
      logger.info(`Deleted price recommendation with ID: ${id}`);
    } else {
      logger.warn(`Attempted to delete non-existent price recommendation with ID: ${id}`);
    }
    
    return success;
  } catch (error) {
    logger.error(`Error deleting price recommendation with ID: ${id}`, { error });
    throw error;
  }
};

/**
 * Get price statistics
 */
export const getPriceStatistics = async (): Promise<{
  totalRecommendations: number;
  averageRecommendedPrice: number;
  mostCommonBrand: string | null;
  averageCarAge: number;
}> => {
  try {
    const [
      totalRecommendations,
      averageRecommendedPrice,
      mostCommonBrand,
      averageCarAge,
    ] = await Promise.all([
      PriceRecommendation.countDocuments(),
      PriceRecommendation.aggregate([
        { $group: { _id: null, avgPrice: { $avg: '$recommendedPrice' } } },
      ]).then((results) => (results[0]?.avgPrice || 0).toFixed(2)),
      PriceRecommendation.aggregate([
        { $group: { _id: '$brand', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 1 },
      ]).then((results) => results[0]?._id || null),
      PriceRecommendation.aggregate([
        { $group: { _id: null, avgAge: { $avg: '$carAge' } } },
      ]).then((results) => (results[0]?.avgAge || 0).toFixed(1)),
    ]);

    return {
      totalRecommendations,
      averageRecommendedPrice: parseFloat(averageRecommendedPrice as string),
      mostCommonBrand,
      averageCarAge: parseFloat(averageCarAge as string),
    };
  } catch (error) {
    logger.error('Error getting price statistics', { error });
    throw error;
  }
};
