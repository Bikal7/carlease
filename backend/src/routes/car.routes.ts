import { Router } from 'express';
import { 
  getCars, 
  getCarById, 
  createCar, 
  updateCar, 
  deleteCar, 
  getCarsByOwner 
} from '../controllers/car.controller';
import { protect } from '../middleware/auth.middleware';

const router = Router();

// Public routes
router.get('/', getCars);
router.get('/owner/:ownerId', getCarsByOwner);
router.get('/:id', getCarById);

// Protected routes (require authentication)
router.use(protect);
router.post('/', createCar);
router.put('/:id', updateCar);
router.delete('/:id', deleteCar);

export default router;
