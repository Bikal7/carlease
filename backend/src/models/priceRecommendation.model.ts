import { Schema, model, Document } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

// Define the interface for the PriceRecommendation document
export interface IPriceRecommendation extends Document {
  _id: string;
  carAge: number;
  kmRun: number;
  brand: string;
  model: string;
  purchasePrice: number;
  marketAvailability: 'very common' | 'common' | 'rare' | 'very rare';
  recommendedPrice: number;
  calculationDetails: {
    basePrice: number;
    depreciationRate: number;
    kmRate: number;
    yearsUsedInCalculation: number;
    kmFactor: number;
    marketMultiplier: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

// Define the schema
const priceRecommendationSchema = new Schema<IPriceRecommendation>(
  {
    _id: {
      type: String,
      default: () => `pr_${uuidv4()}`,
    },
    carAge: {
      type: Number,
      required: true,
      min: 0,
      max: 50,
    },
    kmRun: {
      type: Number,
      required: true,
      min: 0,
    },
    brand: {
      type: String,
      required: true,
      trim: true,
    },
    model: {
      type: String,
      required: true,
      trim: true,
    },
    purchasePrice: {
      type: Number,
      required: true,
      min: 0,
    },
    marketAvailability: {
      type: String,
      required: true,
      enum: ['very common', 'common', 'rare', 'very rare'],
    },
    recommendedPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    calculationDetails: {
      basePrice: {
        type: Number,
        required: true,
      },
      depreciationRate: {
        type: Number,
        required: true,
      },
      kmRate: {
        type: Number,
        required: true,
      },
      yearsUsedInCalculation: {
        type: Number,
        required: true,
      },
      kmFactor: {
        type: Number,
        required: true,
      },
      marketMultiplier: {
        type: Number,
        required: true,
      },
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: function (doc, ret) {
        ret.id = ret._id;
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Create and export the model
const PriceRecommendation = model<IPriceRecommendation>(
  'PriceRecommendation',
  priceRecommendationSchema
);

export default PriceRecommendation;
