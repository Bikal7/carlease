import { Router } from 'express';
import { recommendPrice, predictCarPrice } from '../controllers/price.controller';
import { validate } from '../middleware/validation.middleware';
import { priceRecommendationSchema } from '../validations/price.validation';

const router = Router();

/**
 * @route   POST /api/price/recommend
 * @desc    Get price recommendation for a car
 * @access  Public
 */
router.post('/recommend', validate(priceRecommendationSchema), recommendPrice);

/**
 * @route   POST /api/price/predict
 * @desc    Predict car price based on historical data
 * @access  Public
 */
router.post('/predict', predictCarPrice);

export default router;
