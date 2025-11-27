import fs from 'fs';
import path from 'path';
import { logger } from '../utils/logger';

export interface CarRecord {
    brand: string;
    model: string;
    year: number;
    age: number;
    kmDriven: number;
    transmission: string;
    owner: string;
    fuelType: string;
    postedDate: string;
    additionInfo: string;
    askPrice: number;
}

let carData: CarRecord[] = [];

const stripQuotes = (str: string): string => {
    return str ? str.replace(/^"|"$/g, '').trim() : '';
};

const parsePrice = (priceStr: string): number => {
    if (!priceStr) return 0;
    // Remove "₹", ",", and whitespace and quotes
    const cleaned = priceStr.replace(/[₹,\s"]/g, '');
    return parseInt(cleaned, 10) || 0;
};

const parseKm = (kmStr: string): number => {
    if (!kmStr) return 0;
    // Remove "km", ",", and whitespace and quotes
    const cleaned = kmStr.replace(/[km,\s"]/g, '');
    return parseFloat(cleaned) || 0;
};

export const loadCarData = (): void => {
    try {
        // Adjust path to point to the root directory where the CSV is located
        // backend/src/services/ -> backend/src/ -> backend/ -> CarLeaseAi/
        const csvPath = path.join(__dirname, '../../../used_cars_dataset_v2.csv');

        if (!fs.existsSync(csvPath)) {
            logger.error(`CSV file not found at path: ${csvPath}`);
            return;
        }

        const fileContent = fs.readFileSync(csvPath, 'utf-8');
        const lines = fileContent.split('\n');

        // Skip header
        const dataLines = lines.slice(1);

        const records: CarRecord[] = [];

        for (const line of dataLines) {
            if (!line.trim()) continue;

            // Regex to split by comma, ignoring commas inside quotes
            const columns = line.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/);

            if (columns.length < 11) continue;

            const record: CarRecord = {
                brand: stripQuotes(columns[0]),
                model: stripQuotes(columns[1]),
                year: parseInt(stripQuotes(columns[2])) || 0,
                age: parseInt(stripQuotes(columns[3])) || 0,
                kmDriven: parseKm(columns[4]),
                transmission: stripQuotes(columns[5]),
                owner: stripQuotes(columns[6]),
                fuelType: stripQuotes(columns[7]),
                postedDate: stripQuotes(columns[8]),
                additionInfo: stripQuotes(columns[9]),
                askPrice: parsePrice(columns[10]),
            };

            if (record.askPrice > 0) {
                records.push(record);
            }
        }

        carData = records;
        logger.info(`Successfully loaded ${carData.length} car records from CSV.`);
    } catch (error) {
        logger.error('Error loading car data from CSV', { error });
    }
};

export const getCarData = (): CarRecord[] => {
    if (carData.length === 0) {
        loadCarData();
    }
    return carData;
};
