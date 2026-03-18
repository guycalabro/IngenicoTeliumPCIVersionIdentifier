import { CheckCircle2, Server } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Processor } from "@/data/pciData";

interface ProcessorCardProps {
  id: Processor;
  name: string;
  selected: boolean;
  onClick: () => void;
}

export function ProcessorCard({ name, selected, onClick }: ProcessorCardProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        "relative flex items-center p-5 rounded-xl cursor-pointer transition-all duration-300 ease-out border-2",
        "bg-card hover:shadow-md hover:-translate-y-0.5",
        selected 
          ? "border-primary bg-primary/5 shadow-sm shadow-primary/5 ring-2 ring-primary/10" 
          : "border-border hover:border-primary/40 shadow-sm"
      )}
    >
      <div className={cn(
        "flex items-center justify-center w-12 h-12 rounded-full mr-4 transition-colors",
        selected ? "bg-primary text-primary-foreground shadow-inner" : "bg-secondary text-secondary-foreground"
      )}>
        <Server className="w-6 h-6" />
      </div>

      <div className="flex-1 pr-8">
        <h3 className={cn("text-base font-semibold", selected ? "text-primary" : "text-foreground")}>
          {name}
        </h3>
      </div>

      <div className="absolute right-5">
        <div className={cn(
          "w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors",
          selected ? "border-primary bg-primary" : "border-muted-foreground/30"
        )}>
          {selected && <CheckCircle2 className="w-4 h-4 text-primary-foreground" />}
        </div>
      </div>
    </div>
  );
}
