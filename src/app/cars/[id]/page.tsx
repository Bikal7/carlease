"use client";

import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import { useAppContext } from "@/hooks/useAppContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { ArrowLeft, Calendar, Gauge, Tag, User, Wrench } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function CarDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { cars, user, updateCar } = useAppContext();
  const { toast } = useToast();

  const carId = params.id as string;
  const car = cars.find(c => c.id === carId);

  if (!car) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <h1 className="font-headline text-2xl">Car not found</h1>
        <p className="text-muted-foreground">The listing you are looking for does not exist or has been removed.</p>
        <Button onClick={() => router.push('/')} className="mt-4">Go Home</Button>
      </div>
    );
  }

  const handleMarkAsSold = () => {
    updateCar(car.id, { sold: true });
    toast({
      title: "Success!",
      description: `${car.make} ${car.model} has been marked as sold.`,
    });
  };

  const formatPrice = (price?: number) => {
    if (price === undefined) return "Price on request";
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "NPR",
      maximumFractionDigits: 0,
    }).format(price);
  };

  const isOwner = user?.id === car.ownerId;

  return (
    <div className="container mx-auto max-w-6xl px-4 py-8">
      <Button variant="ghost" onClick={() => router.back()} className="mb-6">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Listings
      </Button>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-5">
        <div className="md:col-span-3">
          <Carousel className="w-full">
            <CarouselContent>
              {car.images.map((img, index) => (
                <CarouselItem key={index}>
                  <Card className="overflow-hidden">
                    <CardContent className="relative aspect-video p-0">
                      <Image
                        src={img}
                        alt={`${car.make} ${car.model} image ${index + 1}`}
                        fill
                        className="object-cover"
                        data-ai-hint={`${car.make} ${car.model}`}
                      />
                    </CardContent>
                  </Card>
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious className="ml-16" />
            <CarouselNext className="mr-16" />
          </Carousel>
        </div>
        <div className="md:col-span-2">
          <Card className="h-full">
            <CardContent className="flex h-full flex-col p-6">
              <div className="mb-4">
                <Badge variant={car.sold ? "destructive" : "secondary"}>{car.sold ? "Sold" : "Available"}</Badge>
              </div>
              <h1 className="font-headline text-3xl font-bold">{car.listingTitle}</h1>
              <h2 className="text-2xl font-semibold text-primary">{formatPrice(car.marketPrice)}</h2>

              <div className="my-6 grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center gap-2"><Tag className="h-4 w-4 text-muted-foreground" /> <strong>Make:</strong> {car.make}</div>
                <div className="flex items-center gap-2"><Wrench className="h-4 w-4 text-muted-foreground" /> <strong>Model:</strong> {car.model}</div>
                <div className="flex items-center gap-2"><Calendar className="h-4 w-4 text-muted-foreground" /> <strong>Made:</strong> {car.yearMade}</div>
                <div className="flex items-center gap-2"><User className="h-4 w-4 text-muted-foreground" /> <strong>Bought:</strong> {car.yearBought}</div>
                <div className="flex items-center gap-2 col-span-2"><Gauge className="h-4 w-4 text-muted-foreground" /> <strong>Mileage:</strong> {car.kmRun.toLocaleString()} km</div>
              </div>

              <p className="text-muted-foreground">{car.description}</p>

              <div className="mt-auto pt-6">
                {isOwner && !car.sold && (
                  <Button onClick={handleMarkAsSold} className="w-full">Mark as Sold</Button>
                )}
                {!isOwner && !car.sold && (
                  <Button className="w-full">Contact Seller</Button>
                )}
                {car.sold && (
                  <Button disabled variant="outline" className="w-full">This car has been sold</Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
