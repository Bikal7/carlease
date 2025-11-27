import { Schema, model, Document } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

export interface ICar extends Document {
  _id: string;
  make: string;
  model: string;
  yearMade: number;
  yearBought: number;
  kmRun: number;
  purchasePrice: number;
  listingPrice: number;
  listingTitle: string;
  description: string;
  marketAvailability: 'very common' | 'common' | 'rare' | 'very rare';
  images: string[];
  sold: boolean;
  ownerId: string;
  createdAt: Date;
  updatedAt: Date;
}

const carSchema = new Schema<ICar>(
  {
    _id: {
      type: String,
      default: () => `car_${uuidv4()}`,
    },
    make: {
      type: String,
      required: true,
      trim: true,
    },
    model: {
      type: String,
      required: true,
      trim: true,
    },
    yearMade: {
      type: Number,
      required: true,
      min: 1900,
      max: new Date().getFullYear() + 1,
    },
    yearBought: {
      type: Number,
      required: true,
      min: 1900,
      max: new Date().getFullYear() + 1,
    },
    kmRun: {
      type: Number,
      required: true,
      min: 0,
    },
    purchasePrice: {
      type: Number,
      required: true,
      min: 0,
    },
    listingPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    listingTitle: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    marketAvailability: {
      type: String,
      required: true,
      enum: ['very common', 'common', 'rare', 'very rare'],
    },
    images: {
      type: [String],
      default: ['https://placehold.co/600x400.png'],
    },
    sold: {
      type: Boolean,
      default: false,
    },
    ownerId: {
      type: String,
      required: true,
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

// Indexes for better query performance
carSchema.index({ make: 1, model: 1 });
carSchema.index({ ownerId: 1 });
carSchema.index({ sold: 1 });

const Car = model<ICar>('Car', carSchema);

export default Car;
