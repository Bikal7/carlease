"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, ArrowLeft } from "lucide-react";

import { useAppContext } from "@/hooks/useAppContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Car } from "@/types";

const carBrands = ["Honda", "Ford", "Tesla", "Toyota", "Porsche", "Jeep", "BMW", "Mercedes-Benz", "Audi", "Nissan"];
const marketAvailabilities = ["very common", "common", "rare", "very rare"] as const;

const listingSchema = z.object({
  make: z.string().min(1, "Brand is required"),
  model: z.string().min(1, "Model is required"),
  yearMade: z.coerce.number().min(1900, "Invalid year").max(new Date().getFullYear() + 1),
  yearBought: z.coerce.number().min(1900, "Invalid year").max(new Date().getFullYear() + 1),
  kmRun: z.coerce.number().min(0, "Kilometers must be positive"),
  purchasePrice: z.coerce.number().min(1, "Purchase price is required"),
  listingPrice: z.coerce.number().min(1, "Listing price is required"),
  listingTitle: z.string().min(5, "Title must be at least 5 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  marketAvailability: z.enum(marketAvailabilities),
  // Optional array of image URLs; empty strings allowed in UI, filtered on submit
  images: z
    .array(z.string().url("Enter a valid image URL").or(z.literal('')))
    .optional(),
});

type ListingFormValues = z.infer<typeof listingSchema>;

export default function AddListingPage() {
  const { user, addCar } = useAppContext();
  const router = useRouter();
  const { toast } = useToast();

  const form = useForm<ListingFormValues>({
    resolver: zodResolver(listingSchema),
    defaultValues: {
      make: "",
      model: "",
      yearMade: undefined,
      yearBought: undefined,
      kmRun: undefined,
      purchasePrice: undefined,
      listingPrice: undefined,
      listingTitle: "",
      description: "",
      marketAvailability: "common",
      images: [""]
    },
  });

  const { fields: imageFields, append: appendImage, remove: removeImage } = useFieldArray({
    control: form.control,
    name: "images"
  });

  useEffect(() => {
    if (!user) {
      router.push("/login");
    }
  }, [user, router]);

  const calculateSuggestedPrice = (purchasePrice: number, yearMade: number, kmRun: number, marketAvailability: string) => {
    if (!purchasePrice || !yearMade || kmRun === undefined) return purchasePrice * 0.8; // Default to 20% depreciation if data is missing

    const currentYear = new Date().getFullYear();
    const age = currentYear - yearMade;

    // Base depreciation: 15-20% per year
    let depreciationRate = 0.15 + (Math.random() * 0.05); // Random between 15-20%

    // Adjust depreciation based on kilometers (higher km = higher depreciation)
    const kmDepreciation = Math.min(kmRun / 200000, 0.3); // Up to 30% additional depreciation for high mileage

    // Adjust based on market availability
    const marketFactor = {
      'very common': 0.9,
      'common': 1.0,
      'rare': 1.1,
      'very rare': 1.2
    }[marketAvailability] || 1.0;

    // Calculate total depreciation (capped at 80% of original price)
    const totalDepreciation = Math.min(
      (depreciationRate * age) + (kmDepreciation * 0.5), // km impact is halved
      0.8 // Max 80% depreciation
    );

    // Apply market factor and ensure it doesn't exceed purchase price
    let suggestedPrice = purchasePrice * (1 - totalDepreciation) * marketFactor;

    // Ensure price doesn't exceed purchase price
    suggestedPrice = Math.min(suggestedPrice, purchasePrice * 0.95); // Cap at 95% of purchase price

    // Round to nearest 100 for cleaner numbers
    return Math.round(suggestedPrice / 100) * 100;
  };

  const handleGenerateTitle = () => {
    const { make, model, yearMade, kmRun, purchasePrice, marketAvailability } = form.getValues();

    if (make && model && yearMade) {
      let condition = 'Good';

      // Determine condition based on age and kilometers
      if (kmRun && purchasePrice) {
        const kmPerYear = kmRun / (new Date().getFullYear() - yearMade + 1);
        if (kmPerYear < 10000) condition = 'Excellent';
        else if (kmPerYear < 20000) condition = 'Very Good';
        else condition = 'Good';
      }

      const title = `${yearMade} ${make} ${model} - ${condition} Condition`;
      form.setValue("listingTitle", title, { shouldValidate: true });
    }
  };

  const onSubmit = async (data: ListingFormValues) => {
    if (!user) return;
    const cleanedImages = (data.images || [])
      .map((u) => u.trim())
      .filter((u) => u.length > 0);
    const newCar: Car = {
      ...data,
      id: Date.now().toString(),
      images: cleanedImages.length > 0 ? cleanedImages : ["https://placehold.co/600x400.png"],
      sold: false,
      ownerId: user.id,
    };
    const created = await addCar(newCar);
    toast({
      title: "Listing Created!",
      description: "Your car has been successfully listed for sale.",
    });
    router.push(`/cars/${created.id}`);
  };

  if (!user) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-4xl px-4 py-12">
      <Button variant="ghost" onClick={() => router.back()} className="mb-4">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back
      </Button>
      <Card>
        <CardHeader>
          <CardTitle className="font-headline text-3xl">List Your Car</CardTitle>
          <CardDescription>Fill in the details below to put your car on the market.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="make"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Make / Brand</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger><SelectValue placeholder="Select a brand" /></SelectTrigger>
                        </FormControl>
                        <SelectContent>{carBrands.map(b => <SelectItem key={b} value={b}>{b}</SelectItem>)}</SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField control={form.control} name="model" render={({ field }) => (
                  <FormItem><FormLabel>Model</FormLabel><FormControl><Input placeholder="e.g., Civic, Mustang" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="yearMade" render={({ field }) => (
                  <FormItem><FormLabel>Year Made</FormLabel><FormControl><Input type="number" placeholder="e.g., 2020" {...field} value={field.value ?? ''} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="yearBought" render={({ field }) => (
                  <FormItem><FormLabel>Year Bought</FormLabel><FormControl><Input type="number" placeholder="e.g., 2021" {...field} value={field.value ?? ''} /></FormControl><FormMessage /></FormItem>
                )} />
              </div>

              <div className="space-y-2 rounded-lg border bg-muted/30 p-4">
                <FormLabel>Images</FormLabel>
                <FormDescription>Add one or more direct image URLs (https://...). First image will be used as the cover.</FormDescription>
                <div className="space-y-3">
                  {imageFields.map((field, index) => (
                    <div key={field.id} className="flex items-center gap-2">
                      <FormField
                        control={form.control}
                        name={`images.${index}` as const}
                        render={({ field }) => (
                          <FormItem className="flex-1">
                            <FormControl>
                              <Input placeholder="https://example.com/car.jpg" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => removeImage(index)}
                      >
                        Remove
                      </Button>
                    </div>
                  ))}
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => appendImage("")}
                >
                  Add Image URL
                </Button>
              </div>
              <FormField control={form.control} name="kmRun" render={({ field }) => (
                <FormItem><FormLabel>Kilometers Run</FormLabel><FormControl><Input type="number" placeholder="e.g., 25000" {...field} value={field.value ?? ''} /></FormControl><FormMessage /></FormItem>
              )} />

              <div className="space-y-2">
                <FormField control={form.control} name="listingTitle" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Listing Title</FormLabel>
                    <div className="flex items-center gap-2">
                      <FormControl><Input placeholder="e.g., Well-maintained 2020 Honda Civic" {...field} /></FormControl>
                      <Button type="button" variant="outline" onClick={handleGenerateTitle}>
                        Generate
                      </Button>
                    </div>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>

              <FormField control={form.control} name="description" render={({ field }) => (
                <FormItem><FormLabel>Description</FormLabel><FormControl><Textarea placeholder="Describe your car's features and condition..." {...field} /></FormControl><FormMessage /></FormItem>
              )} />

              <FormField
                control={form.control}
                name="marketAvailability"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Market Availability</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger><SelectValue placeholder="Select market availability" /></SelectTrigger>
                      </FormControl>
                      <SelectContent>{marketAvailabilities.map(b => <SelectItem key={b} value={b}>{b}</SelectItem>)}</SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="space-y-4 rounded-lg border bg-muted/30 p-4">
                <FormField control={form.control} name="purchasePrice" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Purchase Price (NPR)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="e.g., 25000"
                        {...field}
                        value={field.value ?? ''}
                      />
                    </FormControl>
                    <FormDescription>How much you paid for the car</FormDescription>
                    <FormMessage />
                  </FormItem>
                )} />

                <div className="pt-2">
                  <FormField control={form.control} name="listingPrice" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Your Asking Price (NPR)</FormLabel>
                      <div className="flex items-center gap-2">
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="e.g., 22500"
                            {...field}
                            value={field.value ?? ''}
                          />
                        </FormControl>
                        <Button
                          type="button"
                          variant="secondary"
                          onClick={() => {
                            const { purchasePrice, yearMade, kmRun, marketAvailability } = form.getValues();
                            if (purchasePrice && yearMade && kmRun !== undefined && marketAvailability) {
                              const suggestedPrice = calculateSuggestedPrice(
                                purchasePrice,
                                yearMade,
                                kmRun,
                                marketAvailability
                              );
                              form.setValue('listingPrice', suggestedPrice, { shouldValidate: true });

                              // Show toast with explanation
                              const currentYear = new Date().getFullYear();
                              const age = currentYear - yearMade;
                              const kmPerYear = Math.round(kmRun / (age || 1));

                              toast({
                                title: "Price Suggestion",
                                description: `Suggested price based on ${age} year${age !== 1 ? 's' : ''} old, ${kmRun.toLocaleString()} km (${kmPerYear.toLocaleString()} km/year) and ${marketAvailability} market availability.`,
                              });
                            } else {
                              toast({
                                variant: "destructive",
                                title: "Missing Information",
                                description: "Please fill in Purchase Price, Year Made, Kilometers Run, and Market Availability for an accurate price suggestion.",
                              });
                            }
                          }}
                        >
                          Suggest Price
                        </Button>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>

              </div>

              <Button type="submit" size="lg" className="w-full" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Create Listing
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
