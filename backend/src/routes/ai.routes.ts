import { Router } from 'express';
import { getPricePrediction, getDealClassification } from '../controllers/ai.controller';

const router = Router();

router.post('/predict-price', getPricePrediction);
router.post('/classify-deal', getDealClassification);

export default router;
