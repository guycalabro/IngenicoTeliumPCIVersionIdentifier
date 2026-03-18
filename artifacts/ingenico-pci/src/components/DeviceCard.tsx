import { useState } from "react";
import { CheckCircle2, CreditCard } from "lucide-react";
import { cn } from "@/lib/utils";
import type { DeviceInfo, DeviceFamily } from "@/data/pciData";

function DeviceIconFallback({ deviceId, className }: { deviceId: DeviceFamily; className?: string }) {
  switch (deviceId) {
    case 'iPP320/iPP350':
      return (
        <svg viewBox="0 0 120 140" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
          <rect x="30" y="20" width="60" height="100" rx="8" stroke="currentColor" strokeWidth="3" fill="currentColor" fillOpacity="0.05" />
          <rect x="38" y="30" width="44" height="25" rx="2" stroke="currentColor" strokeWidth="2" fill="currentColor" fillOpacity="0.1" />
          <circle cx="45" cy="70" r="3" fill="currentColor" />
          <circle cx="60" cy="70" r="3" fill="currentColor" />
          <circle cx="75" cy="70" r="3" fill="currentColor" />
          <circle cx="45" cy="85" r="3" fill="currentColor" />
          <circle cx="60" cy="85" r="3" fill="currentColor" />
          <circle cx="75" cy="85" r="3" fill="currentColor" />
          <circle cx="45" cy="100" r="3" fill="currentColor" />
          <circle cx="60" cy="100" r="3" fill="currentColor" />
          <circle cx="75" cy="100" r="3" fill="currentColor" />
          <path d="M92 40 L92 90" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'iSC Touch 250':
      return (
        <svg viewBox="0 0 120 140" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
          <rect x="15" y="25" width="90" height="85" rx="8" stroke="currentColor" strokeWidth="3" fill="currentColor" fillOpacity="0.05" />
          <rect x="25" y="35" width="70" height="50" rx="3" stroke="currentColor" strokeWidth="2" fill="currentColor" fillOpacity="0.1" />
          <rect x="10" y="45" width="5" height="40" rx="2" fill="currentColor" fillOpacity="0.4" />
          <path d="M30 97 L90 97" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'iCT220/iCT250':
      return (
        <svg viewBox="0 0 120 140" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
          <path d="M35 25 C 35 15, 85 15, 85 25" stroke="currentColor" strokeWidth="3" fill="currentColor" fillOpacity="0.1" />
          <rect x="30" y="25" width="60" height="95" rx="6" stroke="currentColor" strokeWidth="3" fill="currentColor" fillOpacity="0.05" />
          <rect x="38" y="35" width="44" height="22" rx="2" stroke="currentColor" strokeWidth="2" fill="currentColor" fillOpacity="0.1" />
          <rect x="42" y="65" width="8" height="6" rx="1" fill="currentColor" fillOpacity="0.8" />
          <rect x="56" y="65" width="8" height="6" rx="1" fill="currentColor" fillOpacity="0.8" />
          <rect x="70" y="65" width="8" height="6" rx="1" fill="currentColor" fillOpacity="0.8" />
          <rect x="42" y="76" width="8" height="6" rx="1" fill="currentColor" fillOpacity="0.8" />
          <rect x="56" y="76" width="8" height="6" rx="1" fill="currentColor" fillOpacity="0.8" />
          <rect x="70" y="76" width="8" height="6" rx="1" fill="currentColor" fillOpacity="0.8" />
          <rect x="42" y="87" width="8" height="6" rx="1" fill="currentColor" fillOpacity="0.8" />
          <rect x="56" y="87" width="8" height="6" rx="1" fill="currentColor" fillOpacity="0.8" />
          <rect x="70" y="87" width="8" height="6" rx="1" fill="currentColor" fillOpacity="0.8" />
          <path d="M40 110 L80 110" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'iSMP4':
      return (
        <svg viewBox="0 0 120 140" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
          <rect x="35" y="15" width="50" height="110" rx="10" stroke="currentColor" strokeWidth="3" fill="currentColor" fillOpacity="0.05" />
          <path d="M45 15 L75 15" stroke="currentColor" strokeWidth="2" />
          <rect x="42" y="28" width="36" height="40" rx="2" stroke="currentColor" strokeWidth="2" fill="currentColor" fillOpacity="0.1" />
          <circle cx="48" cy="80" r="2.5" fill="currentColor" />
          <circle cx="60" cy="80" r="2.5" fill="currentColor" />
          <circle cx="72" cy="80" r="2.5" fill="currentColor" />
          <circle cx="48" cy="92" r="2.5" fill="currentColor" />
          <circle cx="60" cy="92" r="2.5" fill="currentColor" />
          <circle cx="72" cy="92" r="2.5" fill="currentColor" />
          <circle cx="48" cy="104" r="2.5" fill="currentColor" />
          <circle cx="60" cy="104" r="2.5" fill="currentColor" />
          <circle cx="72" cy="104" r="2.5" fill="currentColor" />
        </svg>
      );
    default:
      return <CreditCard className={className} strokeWidth={1.5} />;
  }
}

function DeviceImage({ device, selected }: { device: DeviceInfo; selected: boolean }) {
  const [imgError, setImgError] = useState(false);

  if (!imgError) {
    return (
      <img
        src={device.imageUrl}
        alt={device.name}
        className="w-full h-full object-contain max-h-[120px] drop-shadow-sm"
        onError={() => setImgError(true)}
        loading="eager"
      />
    );
  }

  return (
    <DeviceIconFallback
      deviceId={device.id}
      className={cn(
        "w-24 h-24 transition-colors duration-300",
        selected ? "text-primary" : "text-muted-foreground group-hover:text-primary/80"
      )}
    />
  );
}

interface DeviceCardProps {
  device: DeviceInfo;
  selected: boolean;
  onClick: () => void;
}

export function DeviceCard({ device, selected, onClick }: DeviceCardProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        "relative flex flex-col items-center justify-between p-6 rounded-2xl cursor-pointer transition-all duration-300 ease-out border-2 group",
        "bg-card hover:shadow-xl hover:-translate-y-1",
        selected
          ? "border-primary shadow-lg shadow-primary/10 ring-4 ring-primary/5"
          : "border-border hover:border-primary/50 shadow-sm"
      )}
    >
      {selected && (
        <div className="absolute top-4 right-4 bg-primary text-primary-foreground rounded-full p-0.5 shadow-sm animate-in zoom-in duration-200">
          <CheckCircle2 className="w-5 h-5" />
        </div>
      )}

      <div className="flex-1 w-full flex items-center justify-center min-h-[160px] p-4">
        <div className={cn(
          "flex items-center justify-center w-full h-full rounded-xl max-w-[160px] p-3 transition-transform duration-500",
          selected ? "bg-primary/10 scale-105" : "bg-muted/50 group-hover:bg-primary/5 group-hover:scale-105"
        )}>
          <DeviceImage device={device} selected={selected} />
        </div>
      </div>

      <div className="mt-6 text-center w-full">
        <h3 className="text-lg font-bold text-foreground leading-tight">
          {device.name}
        </h3>
        <p className="text-sm text-muted-foreground mt-1.5 font-medium">
          {device.description}
        </p>
      </div>
    </div>
  );
}
