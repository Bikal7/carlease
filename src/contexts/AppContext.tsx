"use client";

import { createContext, useState, ReactNode, useEffect } from 'react';
import type { Car, User } from '@/types';
import { dummyCars, DUMMY_USERS } from '@/data/cars';
import { getCarsApi, createCarApi, loginApi, registerApi, type BackendCar } from '@/lib/api';

interface AppContextType {
  user: User | null;
  cars: Car[];
  login: (email: string, password: string) => Promise<User | null>;
  logout: () => void;
  addCar: (car: Car) => Promise<Car>;
  updateCar: (carId: string, updatedData: Partial<Car>) => void;
  register: (name: string, email: string, password: string, phone?: string) => Promise<User>;
}

export const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [cars, setCars] = useState<Car[]>([]);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    // This effect runs only on the client, after the component has mounted.
    setIsMounted(true);
    // Restore persisted user if present
    try {
      const stored = localStorage.getItem('carlease_user');
      if (stored) {
        const parsed = JSON.parse(stored) as User;
        setUser(parsed);
      }
    } catch {}
    // Load cars from backend; fall back to dummy data on failure.
    (async () => {
      try {
        const apiCars = await getCarsApi();
        const mapped: Car[] = apiCars.map((c: BackendCar) => ({
          id: c.id,
          make: c.make,
          model: c.model,
          yearMade: c.yearMade,
          yearBought: c.yearBought,
          kmRun: c.kmRun,
          purchasePrice: c.purchasePrice,
          listingPrice: c.listingPrice,
          marketPrice: c.listingPrice, // display price
          images: c.images && c.images.length ? c.images : ['https://placehold.co/600x400.png'],
          sold: c.sold,
          ownerId: c.ownerId,
          description: c.description,
          listingTitle: c.listingTitle,
          marketAvailability: c.marketAvailability,
        }));
        setCars(mapped);
      } catch {
        setCars(dummyCars);
      }
    })();
  }, []);

  const login = async (email: string, password: string): Promise<User | null> => {
    // Try backend login first
    try {
      const res = await loginApi(email, password);
      const u: User = { id: res.id, name: res.name, email: res.email, token: res.token };
      setUser(u);
      try { localStorage.setItem('carlease_user', JSON.stringify(u)); } catch {}
      return u;
    } catch {
      // Fallback to demo login by email only
      const foundUser = DUMMY_USERS.find(u => u.email === email);
      if (foundUser) {
        setUser(foundUser);
        try { localStorage.setItem('carlease_user', JSON.stringify(foundUser)); } catch {}
        return foundUser;
      }
      return null;
    }
  };

  const register = async (name: string, email: string, password: string, phone?: string): Promise<User> => {
    const res = await registerApi(name, email, password, phone);
    const u: User = { id: res.id, name: res.name, email: res.email, token: res.token };
    setUser(u);
    try { localStorage.setItem('carlease_user', JSON.stringify(u)); } catch {}
    return u;
  };

  const logout = () => {
    setUser(null);
    try { localStorage.removeItem('carlease_user'); } catch {}
  };

  const addCar = async (car: Car): Promise<Car> => {
    if (!user?.token) {
      throw new Error('Not authenticated. Please log in to create a listing.');
    }
    try {
      const created = await createCarApi(
        {
          make: car.make,
          model: car.model,
          yearMade: car.yearMade,
          yearBought: car.yearBought,
          kmRun: car.kmRun,
          purchasePrice: car.purchasePrice,
          listingPrice: car.listingPrice,
          listingTitle: car.listingTitle,
          description: car.description,
          marketAvailability: car.marketAvailability,
          images: car.images,
        },
        user.token
      );
      const mapped: Car = {
        id: created.id,
        make: created.make,
        model: created.model,
        yearMade: created.yearMade,
        yearBought: created.yearBought,
        kmRun: created.kmRun,
        purchasePrice: created.purchasePrice,
        listingPrice: created.listingPrice,
        marketPrice: created.listingPrice,
        images: created.images,
        sold: created.sold,
        ownerId: created.ownerId,
        description: created.description,
        listingTitle: created.listingTitle,
        marketAvailability: created.marketAvailability,
      };
      setCars(prev => [mapped, ...prev]);
      return mapped;
    } catch (e) {
      if (e instanceof Error) throw e;
      throw new Error('Failed to create listing');
    }
  };

  const updateCar = (carId: string, updatedData: Partial<Car>) => {
    setCars(prevCars =>
      prevCars.map(car =>
        car.id === carId ? { ...car, ...updatedData } : car
      )
    );
  };

  const value = {
    user,
    cars,
    login,
    logout,
    addCar,
    updateCar,
    register,
  };

  // By returning null on the server and only rendering children on the client after mounting,
  // we prevent hydration mismatches.
  if (!isMounted) {
    return null;
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}