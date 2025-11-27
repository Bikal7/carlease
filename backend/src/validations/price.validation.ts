import { z } from 'zod';

const marketAvailabilityValues = [
  'very common',
  'common',
  'rare',
  'very rare',
] as const;

export const priceRecommendationSchema = z.object({
  body: z.object({
    carAge: z
      .number()
      .min(0, 'Car age must be 0 or greater')
      .max(50, 'Car age must be 50 years or less'),
    kmRun: z
      .number()
      .min(0, 'Kilometers run must be 0 or greater')
      .max(1000000, 'Kilometers run must be 1,000,000 or less'),
    brand: z.string().min(1, 'Brand is required'),
    model: z.string().min(1, 'Model is required'),
    purchasePrice: z
      .number()
      .min(0, 'Purchase price must be 0 or greater')
      .max(10000000, 'Purchase price must be 10,000,000 or less'),
    marketAvailability: z.enum(marketAvailabilityValues, {
      errorMap: () => ({
        message: `Market availability must be one of: ${marketAvailabilityValues.join(
          ', '
        )}`,
      }),
    }),
  }),
});

export type PriceRecommendationInput = z.infer<
  typeof priceRecommendationSchema
>['body'];
