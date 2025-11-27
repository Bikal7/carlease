import { Request, Response } from 'express';
import { predictPrice } from '../services/pricePrediction.service';
import { classifyDeal } from '../services/dealClassifier.service';
import { logger } from '../utils/logger';

export const getPricePrediction = async (req: Request, res: Response) => {
    try {
        const { brand, model, year, kmDriven, fuelType, transmission } = req.body;

        if (!brand || !model || !year || !kmDriven) {
            return res.status(400).json({ message: 'Missing required fields' });
        }

        const result = predictPrice({
            brand,
            model,
            year: Number(year),
            kmDriven: Number(kmDriven),
            fuelType,
            transmission
        });

        return res.status(200).json(result);
    } catch (error) {
        logger.error('Error in price prediction', { error });
        return res.status(500).json({ message: 'Internal server error' });
    }
};

export const getDealClassification = async (req: Request, res: Response) => {
    try {
        const { brand, model, year, kmDriven, price } = req.body;

        if (!brand || !model || !year || !kmDriven || !price) {
            return res.status(400).json({ message: 'Missing required fields' });
        }

        const result = classifyDeal({
            brand,
            model,
            year: Number(year),
            kmDriven: Number(kmDriven),
            price: Number(price)
        });

        return res.status(200).json(result);
    } catch (error) {
        logger.error('Error in deal classification', { error });
        return res.status(500).json({ message: 'Internal server error' });
    }
};
