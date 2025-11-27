import { Request, Response } from 'express';
import Car from '../models/car.model';

// Get all cars (with optional filters)
export const getCars = async (req: Request, res: Response) => {
  try {
    const { make, model, minYear, maxYear, minPrice, maxPrice, sold } = req.query;
    
    const filter: any = {};
    
    if (make) filter.make = { $regex: make as string, $options: 'i' };
    if (model) filter.model = { $regex: model as string, $options: 'i' };
    if (minYear || maxYear) {
      filter.yearMade = {};
      if (minYear) filter.yearMade.$gte = Number(minYear);
      if (maxYear) filter.yearMade.$lte = Number(maxYear);
    }
    if (minPrice || maxPrice) {
      filter.listingPrice = {};
      if (minPrice) filter.listingPrice.$gte = Number(minPrice);
      if (maxPrice) filter.listingPrice.$lte = Number(maxPrice);
    }
    if (sold !== undefined) filter.sold = sold === 'true';
    
    const cars = await Car.find(filter).sort({ createdAt: -1 });
    res.json(cars);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching cars', error });
  }
};

// Get a single car by ID
export const getCarById = async (req: Request, res: Response) => {
  try {
    const car = await Car.findById(req.params.id);
    if (!car) {
      return res.status(404).json({ message: 'Car not found' });
    }
    res.json(car);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching car', error });
  }
};

// Create a new car listing
export const createCar = async (req: Request, res: Response) => {
  try {
    // Debug logs to diagnose empty body issues
    // These logs are temporary and can be removed after verifying
    // eslint-disable-next-line no-console
    console.log('createCar content-type:', req.headers['content-type']);
    // eslint-disable-next-line no-console
    console.log('createCar auth:', req.headers.authorization ? `${req.headers.authorization.substring(0, 20)}...` : 'none');
    // eslint-disable-next-line no-console
    console.log('createCar body:', req.body);
    // eslint-disable-next-line no-console
    console.log('createCar user:', (req.user as any)?._id || (req.user as any)?.id);

    const newCar = new Car({
      ...req.body,
      ownerId: req.user?.id, // Assuming you have authentication middleware that adds user to req
    });
    const savedCar = await newCar.save();
    res.status(201).json(savedCar);
  } catch (error) {
    res.status(400).json({ message: 'Error creating car', error });
  }
};

// Update a car listing
export const updateCar = async (req: Request, res: Response) => {
  try {
    const car = await Car.findById(req.params.id);
    
    if (!car) {
      return res.status(404).json({ message: 'Car not found' });
    }
    
    // Check if the user is the owner of the car
    if (car.ownerId !== req.user?.id) {
      return res.status(403).json({ message: 'Not authorized to update this car' });
    }
    
    const updatedCar = await Car.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: new Date() },
      { new: true, runValidators: true }
    );
    
    res.json(updatedCar);
  } catch (error) {
    res.status(400).json({ message: 'Error updating car', error });
  }
};

// Delete a car listing
export const deleteCar = async (req: Request, res: Response) => {
  try {
    const car = await Car.findById(req.params.id);
    
    if (!car) {
      return res.status(404).json({ message: 'Car not found' });
    }
    
    // Check if the user is the owner of the car
    if (car.ownerId !== req.user?.id) {
      return res.status(403).json({ message: 'Not authorized to delete this car' });
    }
    
    await Car.findOneAndDelete({ _id: req.params.id });
    res.json({ message: 'Car deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting car', error });
  }
};

// Get cars by owner
export const getCarsByOwner = async (req: Request, res: Response) => {
  try {
    const cars = await Car.find({ ownerId: req.params.ownerId });
    res.json(cars);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching cars by owner', error });
  }
};
