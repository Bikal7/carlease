import { Car } from "lucide-react";

export function Logo() {
  return (
    <div className="flex items-center justify-center font-bold">
      <Car className="mr-2 h-6 w-6 text-primary" />
      <span className="font-headline text-xl font-bold">CarLease AI</span>
    </div>
  );
}
