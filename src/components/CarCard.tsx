"use client";

import Link from "next/link";
import Image from "next/image";
import { Car } from "@/types";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Tag } from "lucide-react";

export function CarCard({ car }: { car: Car }) {
  const formatPrice = (price?: number) => {
    if (price === undefined) return "Price on request";
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "NPR",
      maximumFractionDigits: 0,
    }).format(price);
  };

  const formatKm = (km: number) => {
    return `${new Intl.NumberFormat("en-US").format(km)} km`;
  };

  return (
    <Link href={`/cars/${car.id}`} className="group block">
      <Card className="relative h-full overflow-hidden transition-all duration-300 ease-in-out hover:shadow-xl hover:-translate-y-1">
        {car.sold && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/70 dark:bg-black/70">
            <Badge variant="destructive" className="px-4 py-2 text-lg">SOLD</Badge>
          </div>
        )}
        <CardHeader className="p-0">
          <div className="relative aspect-[4/3] w-full overflow-hidden">
            <Image
              src={car.images[0]}
              alt={`${car.make} ${car.model}`}
              fill
              className={cn(
                "object-cover transition-transform duration-300 ease-in-out group-hover:scale-105",
                car.sold && "grayscale"
              )}
              data-ai-hint={`${car.make} ${car.model}`}
            />
          </div>
        </CardHeader>
        <CardContent className="p-4">
          <p className="text-sm text-muted-foreground">{car.yearMade} &bull; {formatKm(car.kmRun)}</p>
          <CardTitle className="mt-1 line-clamp-2 font-headline text-lg">
            {car.listingTitle}
          </CardTitle>
        </CardContent>
        <CardFooter className="p-4 pt-0">
          <div className="flex w-full items-center justify-between">
            <p className="font-semibold text-primary-foreground/90 text-lg">
              {formatPrice(car.marketPrice)}
            </p>
            <Badge variant="secondary">{car.make}</Badge>
          </div>
        </CardFooter>
      </Card>
    </Link>
  );
}
