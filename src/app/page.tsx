"use client";

import { useState } from "react";
import { useAppContext } from "@/hooks/useAppContext";
import { CarCard } from "@/components/CarCard";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Car } from "@/types";

export default function Home() {
  const { cars } = useAppContext();
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOrder, setSortOrder] = useState("newest");

  const filteredAndSortedCars = cars
    .filter((car: Car) =>
      `${car.make} ${car.model} ${car.listingTitle}`
        .toLowerCase()
        .includes(searchTerm.toLowerCase())
    )
    .sort((a: Car, b: Car) => {
      switch (sortOrder) {
        case "price-asc":
          return (a.marketPrice ?? Infinity) - (b.marketPrice ?? Infinity);
        case "price-desc":
          return (b.marketPrice ?? 0) - (a.marketPrice ?? 0);
        case "km-asc":
          return a.kmRun - b.kmRun;
        case "newest":
          return b.yearMade - a.yearMade;
        default:
          return 0;
      }
    });

  return (
    <div className="container mx-auto px-4 py-8">
      <header className="mb-8 text-center">
        <h1 className="font-headline text-4xl font-bold tracking-tight md:text-5xl">
          Find Your Next Ride
        </h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Browse our curated collection of quality used cars.
        </p>
      </header>

      <div className="mb-8 flex flex-col gap-4 rounded-lg border bg-card p-4 sm:flex-row sm:items-center">
        <div className="flex-grow">
          <Input
            type="text"
            placeholder="Search by make, model, or keyword..."
            className="w-full"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-muted-foreground">Sort by:</span>
          <Select value={sortOrder} onValueChange={setSortOrder}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Sort order" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest</SelectItem>
              <SelectItem value="price-asc">Price: Low to High</SelectItem>
              <SelectItem value="price-desc">Price: High to Low</SelectItem>
              <SelectItem value="km-asc">Mileage: Low to High</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {filteredAndSortedCars.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredAndSortedCars.map((car: Car) => (
            <CarCard key={car.id} car={car} />
          ))}
        </div>
      ) : (
        <div className="py-24 text-center">
          <h2 className="font-headline text-2xl font-semibold">No Matching Cars Found</h2>
          <p className="mt-2 text-muted-foreground">Try adjusting your search or filters.</p>
        </div>
      )}
    </div>
  );
}
