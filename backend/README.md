# CarLeaseAI Backend

This is the backend service for the CarLeaseAI application, providing AI-powered car price recommendations.

## Features

- RESTful API endpoints
- Request validation
- Error handling
- Logging
- MongoDB integration
- Environment-based configuration
- TypeScript support

## Prerequisites

- Node.js (v16+)
- npm or yarn
- MongoDB (local or cloud instance)

## Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the root directory with the following variables:
   ```
   NODE_ENV=development
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/carleaseai
   ```

## Available Scripts

- `npm run dev` - Start development server with hot-reload
- `npm run build` - Build the application
- `npm start` - Start production server
- `npm test` - Run tests
- `npm run lint` - Lint code
- `npm run format` - Format code with Prettier

## API Endpoints

### Price Recommendation

- **POST /api/price/recommend** - Get price recommendation for a car

  **Request Body:**
  ```json
  {
    "carAge": 3,
    "kmRun": 45000,
    "brand": "Toyota",
    "model": "Camry",
    "purchasePrice": 25000,
    "marketAvailability": "common"
  }
  ```

  **Response:**
  ```json
  {
    "status": "success",
    "data": {
      "recommendedPrice": 17850,
      "currency": "USD",
      "parameters": {
        "carAge": 3,
        "kmRun": 45000,
        "brand": "Toyota",
        "model": "Camry",
        "purchasePrice": 25000,
        "marketAvailability": "common"
      },
      "calculationDetails": {
        "basePrice": 25000,
        "depreciationRate": 0.15,
        "kmRate": 0.1,
        "yearsUsedInCalculation": 3,
        "kmFactor": 0.045,
        "marketMultiplier": 1
      },
      "timestamp": "2025-08-14T06:30:00.000Z"
    }
  }
  ```

## Environment Variables

- `NODE_ENV` - Application environment (development, production, test)
- `PORT` - Port to run the server on
- `MONGODB_URI` - MongoDB connection string
- `LOG_LEVEL` - Logging level (error, warn, info, debug)

## Project Structure

```
backend/
├── src/
│   ├── config/         # Configuration files
│   ├── controllers/    # Route controllers
│   ├── middleware/     # Custom middleware
│   ├── models/         # Database models
│   ├── routes/         # API routes
│   ├── services/       # Business logic
│   ├── types/          # TypeScript type definitions
│   ├── utils/          # Utility functions
│   └── validations/    # Request validations
├── .env.example       # Example environment variables
├── package.json
└── tsconfig.json
```

## Contributing

1. Fork the repository
2. Create a new branch
3. Make your changes
4. Run tests
5. Submit a pull request

## License

MIT
