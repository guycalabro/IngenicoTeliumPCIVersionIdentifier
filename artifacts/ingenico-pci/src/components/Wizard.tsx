import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, ChevronRight, AlertCircle, ArrowLeft, RotateCcw, CheckCircle2, Phone } from "lucide-react";
import { isBefore } from "date-fns";
import { cn } from "@/lib/utils";

import { DEVICES, PROCESSORS, PART_NUMBERS, RECOMMENDED_DEVICES, getComplianceData, getRecommendedDevice } from "@/data/pciData";
import type { DeviceFamily, Processor } from "@/data/pciData";

import { DeviceCard } from "./DeviceCard";
import { ProcessorCard } from "./ProcessorCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

const slideVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 50 : -50,
    opacity: 0
  }),
  center: {
    zIndex: 1,
    x: 0,
    opacity: 1
  },
  exit: (direction: number) => ({
    zIndex: 0,
    x: direction < 0 ? 50 : -50,
    opacity: 0
  })
};

export function Wizard() {
  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState(1);

  const [device, setDevice] = useState<DeviceFamily | null>(null);
  const [processor, setProcessor] = useState<Processor | null>(null);
  const [partNumber, setPartNumber] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");

  const navigateTo = (newStep: number) => {
    setDirection(newStep > step ? 1 : -1);
    setStep(newStep);
  };

  const handleStartOver = () => {
    setDirection(-1);
    setDevice(null);
    setProcessor(null);
    setPartNumber(null);
    setSearchQuery("");
    setStep(1);
  };

  const filteredParts = PART_NUMBERS.filter(p => {
    const matchesDevice = device ? p.family === device : true;
    const matchesSearch = p.part.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesDevice && matchesSearch;
  });

  return (
    <div className="w-full max-w-5xl mx-auto min-h-[600px] flex flex-col">
      {/* Header / Progress */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            {step > 1 && step < 4 && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => navigateTo(step - 1)}
                className="mr-2 hover-elevate"
                data-testid="button-back"
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
            )}
            <div>
              <h2 className="text-sm font-bold tracking-wider text-primary uppercase">
                {step === 4 ? "Results" : `Step ${step} of 3`}
              </h2>
              <h1 className="text-2xl md:text-3xl font-bold text-foreground mt-1">
                {step === 1 && "Select Device Model"}
                {step === 2 && "Select Processor"}
                {step === 3 && "Enter Part Number"}
                {step === 4 && "Compliance Status"}
              </h1>
            </div>
          </div>
          {step === 4 && (
            <Button variant="outline" onClick={handleStartOver} className="hover-elevate" data-testid="button-start-over">
              <RotateCcw className="w-4 h-4 mr-2" /> Start Over
            </Button>
          )}
        </div>

        {/* Progress Bar */}
        {step < 4 && (
          <div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
            <div
              className="h-full bg-primary transition-all duration-500 ease-out rounded-full"
              style={{ width: `${(step / 3) * 100}%` }}
            />
          </div>
        )}
      </div>

      {/* Main Content Area */}
      <div className="relative flex-1">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={step}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="w-full"
          >
            {step === 1 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6" data-testid="step-device-selection">
                {DEVICES.map((d) => (
                  <DeviceCard
                    key={d.id}
                    device={d}
                    selected={device === d.id}
                    onClick={() => {
                      setDevice(d.id);
                      setTimeout(() => navigateTo(2), 300);
                    }}
                  />
                ))}
              </div>
            )}

            {step === 2 && (
              <div className="max-w-2xl mx-auto space-y-4" data-testid="step-processor-selection">
                <p className="text-sm text-muted-foreground text-center pb-2">
                  Select your processor for reference. Compliance dates apply to all processors.
                </p>
                {PROCESSORS.map((p) => (
                  <ProcessorCard
                    key={p.id}
                    id={p.id}
                    name={p.name}
                    selected={processor === p.id}
                    onClick={() => {
                      setProcessor(p.id);
                      setTimeout(() => navigateTo(3), 300);
                    }}
                  />
                ))}
              </div>
            )}

            {step === 3 && (
              <div className="max-w-2xl mx-auto bg-card rounded-2xl shadow-xl border overflow-hidden flex flex-col h-[500px]" data-testid="step-part-number">
                <div className="p-4 border-b bg-muted/30">
                  <div className="relative">
                    <Search className="absolute left-4 top-3.5 h-5 w-5 text-muted-foreground" />
                    <Input
                      placeholder="Search part numbers..."
                      className="pl-12 py-6 text-lg border-2 focus-visible:ring-primary/20 bg-background"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      autoFocus
                      data-testid="input-part-number-search"
                    />
                  </div>
                  <p className="text-sm text-muted-foreground mt-3 px-2">
                    Showing part numbers for <span className="font-semibold text-foreground">{DEVICES.find(d => d.id === device)?.name}</span>
                  </p>
                </div>

                <div className="flex-1 overflow-y-auto p-2">
                  {filteredParts.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-muted-foreground">
                      <AlertCircle className="w-12 h-12 mb-4 opacity-20" />
                      <p>No part numbers found matching "{searchQuery}"</p>
                    </div>
                  ) : (
                    <div className="grid gap-1">
                      {filteredParts.map((p) => (
                        <div
                          key={p.part}
                          onClick={() => {
                            setPartNumber(p.part);
                            navigateTo(4);
                          }}
                          data-testid={`part-number-${p.part}`}
                          className={cn(
                            "flex items-center justify-between p-4 rounded-xl cursor-pointer transition-colors border border-transparent",
                            partNumber === p.part
                              ? "bg-primary/10 border-primary/20 text-primary font-medium"
                              : "hover:bg-muted/50 hover:border-border"
                          )}
                        >
                          <span className="text-lg">{p.part}</span>
                          <div className="flex items-center gap-2">
                            {p.versions.map(v => (
                              <Badge key={v} variant="outline" className="bg-background text-xs text-muted-foreground uppercase">{v}</Badge>
                            ))}
                            <ChevronRight className="w-5 h-5 text-muted-foreground/50" />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {step === 4 && partNumber && device && processor && (
              <ResultsView
                partNumber={partNumber}
                device={device}
                processor={processor}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

function RecommendedDeviceImage({ imageUrl, name }: { imageUrl: string; name: string }) {
  const [imgError, setImgError] = useState(false);

  if (!imgError) {
    return (
      <img
        src={imageUrl}
        alt={name}
        className="h-24 w-auto object-contain drop-shadow-sm"
        onError={() => setImgError(true)}
        loading="eager"
      />
    );
  }

  return (
    <svg viewBox="0 0 120 140" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-20 w-auto text-primary/60">
      <rect x="30" y="20" width="60" height="100" rx="8" stroke="currentColor" strokeWidth="3" fill="currentColor" fillOpacity="0.05" />
      <rect x="38" y="30" width="44" height="25" rx="2" stroke="currentColor" strokeWidth="2" fill="currentColor" fillOpacity="0.1" />
      <circle cx="45" cy="70" r="3" fill="currentColor" />
      <circle cx="60" cy="70" r="3" fill="currentColor" />
      <circle cx="75" cy="70" r="3" fill="currentColor" />
      <circle cx="45" cy="85" r="3" fill="currentColor" />
      <circle cx="60" cy="85" r="3" fill="currentColor" />
      <circle cx="75" cy="85" r="3" fill="currentColor" />
    </svg>
  );
}

function ResultsView({ partNumber, device, processor }: { partNumber: string; device: DeviceFamily; processor: Processor }) {
  const complianceRecords = getComplianceData(partNumber);
  const partInfo = PART_NUMBERS.find(p => p.part === partNumber);
  const recommended = getRecommendedDevice(partNumber, device);
  const recommendedInfo = RECOMMENDED_DEVICES[recommended];

  if (!partInfo || complianceRecords.length === 0) {
    return (
      <div className="bg-card rounded-2xl p-10 text-center border shadow-sm" data-testid="results-no-data">
        <AlertCircle className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
        <h3 className="text-xl font-semibold mb-2">No Compliance Data Found</h3>
        <p className="text-muted-foreground max-w-md mx-auto">
          We couldn't find specific PCI compliance rules for part number {partNumber}. Please verify the part number or contact Ingenico support.
        </p>
      </div>
    );
  }

  const today = new Date();
  let hasExpired = false;
  let isWarning = false;

  complianceRecords.forEach(r => {
    if (!r.nonComplianceDate) return;
    try {
      const cleanDateStr = r.nonComplianceDate.replace(',', '');
      const ncDate = new Date(cleanDateStr);
      if (!isNaN(ncDate.getTime())) {
        if (isBefore(ncDate, today)) {
          hasExpired = true;
        } else {
          const diffDays = Math.ceil(Math.abs(ncDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
          if (diffDays <= 180) isWarning = true;
        }
      }
    } catch (e) {
      console.error("Failed to parse date", r.nonComplianceDate);
    }
  });

  // Group compliance records by non-compliance date
  const groupedByDate = new Map<string, typeof complianceRecords>();
  complianceRecords.forEach(r => {
    const key = r.nonComplianceDate ?? 'N/A';
    if (!groupedByDate.has(key)) groupedByDate.set(key, []);
    groupedByDate.get(key)!.push(r);
  });

  // Sort groups: past dates first (urgent), then upcoming soonest first, then N/A last
  const sortedGroups = Array.from(groupedByDate.entries()).sort(([dateA], [dateB]) => {
    if (dateA === 'N/A') return 1;
    if (dateB === 'N/A') return -1;
    const a = new Date(dateA.replace(',', '')).getTime();
    const b = new Date(dateB.replace(',', '')).getTime();
    return a - b;
  });

  return (
    <div className="space-y-4" data-testid="results-view">

      {/* Section 1: Configuration — compact dark header */}
      <div className="bg-slate-900 text-white rounded-2xl px-5 py-4 shadow-lg">
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-slate-400 text-xs font-semibold uppercase tracking-widest mb-0.5">Configuration</p>
            <h2 className="text-2xl font-bold leading-tight truncate" data-testid="text-device-name">
              {DEVICES.find(d => d.id === device)?.name}
            </h2>
            <div className="flex flex-wrap gap-2 mt-2 text-xs">
              <span className="bg-slate-800 px-2.5 py-1 rounded-full border border-slate-700 text-slate-200">
                <span className="text-slate-400">Part</span>{' '}
                <strong data-testid="text-part-number">{partNumber}</strong>
              </span>
              <span className="bg-slate-800 px-2.5 py-1 rounded-full border border-slate-700 text-slate-200">
                <span className="text-slate-400">Processor</span>{' '}
                <strong data-testid="text-processor">{PROCESSORS.find(p => p.id === processor)?.name}</strong>
              </span>
            </div>
          </div>
          <div className="flex gap-2 shrink-0">
            {partInfo.versions.map(v => (
              <div
                key={v}
                className="bg-blue-500/20 border border-blue-400 text-white px-3 py-1.5 rounded-xl text-center"
                data-testid={`badge-pci-version-${v}`}
              >
                <span className="block text-[9px] uppercase font-bold tracking-widest opacity-70">PCI</span>
                <span className="text-xl font-black leading-none">{v.toUpperCase()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Section 2: P2PE Compliance Deadlines — grouped by date */}
      <div className="bg-card rounded-2xl border shadow-sm overflow-hidden">
        <div className="px-5 py-3 border-b bg-muted/30">
          <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">P2PE Compliance Deadlines</h3>
        </div>
        <div className="divide-y">
          {sortedGroups.map(([dateKey, records], groupIdx) => {
            let isPast = false;
            let isNear = false;
            if (dateKey !== 'N/A') {
              const ncDate = new Date(dateKey.replace(',', ''));
              if (!isNaN(ncDate.getTime())) {
                isPast = isBefore(ncDate, today);
                const diffDays = Math.ceil(Math.abs(ncDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
                if (!isPast && diffDays <= 180) isNear = true;
              }
            }

            const appNames = records.map(r => r.app).join(', ');
            const versions = [...new Set(records.map(r => r.version))];

            return (
              <div
                key={groupIdx}
                className="flex items-center justify-between gap-4 px-5 py-3"
                data-testid={`compliance-record-${groupIdx}`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className={cn(
                    "w-2 h-2 rounded-full shrink-0",
                    isPast ? "bg-red-500" : isNear ? "bg-amber-500" : dateKey === 'N/A' ? "bg-slate-400" : "bg-green-500"
                  )} />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground truncate" data-testid={`text-app-name-${groupIdx}`}>
                      {appNames}
                    </p>
                    <div className="flex gap-1 mt-0.5">
                      {versions.map(v => (
                        <span key={v} className="text-[10px] font-bold uppercase text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
                          {v}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0 text-right">
                  {dateKey === 'N/A' ? (
                    <span className="text-sm text-muted-foreground italic">N/A</span>
                  ) : (
                    <>
                      {(isPast || isNear) && (
                        <AlertCircle className={cn("w-3.5 h-3.5 shrink-0", isPast ? "text-red-500" : "text-amber-500")} />
                      )}
                      <span
                        className={cn(
                          "text-sm font-semibold",
                          isPast ? "text-red-600 dark:text-red-400" : isNear ? "text-amber-600 dark:text-amber-400" : "text-foreground"
                        )}
                        data-testid={`text-noncompliance-date-${groupIdx}`}
                      >
                        {dateKey}
                      </span>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Section 3: Recommended Upgrade Path — visual + status + CTA */}
      <div className={cn(
        "rounded-2xl border-2 overflow-hidden shadow-sm",
        hasExpired
          ? "border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/20"
          : isWarning
          ? "border-amber-200 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/20"
          : "border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-950/20"
      )}>
        <div className={cn(
          "px-5 py-2.5 border-b flex items-center gap-2",
          hasExpired
            ? "border-red-200 dark:border-red-800 bg-red-100/60 dark:bg-red-900/30"
            : isWarning
            ? "border-amber-200 dark:border-amber-700 bg-amber-100/60 dark:bg-amber-900/30"
            : "border-green-200 dark:border-green-800 bg-green-100/60 dark:bg-green-900/30"
        )}>
          {hasExpired ? (
            <>
              <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" data-testid="status-expired" />
              <span className="text-sm font-bold text-red-700 dark:text-red-300">Action Required — Upgrade Now</span>
            </>
          ) : isWarning ? (
            <>
              <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" data-testid="status-warning" />
              <span className="text-sm font-bold text-amber-700 dark:text-amber-300">Approaching Deadline — Plan Upgrade Soon</span>
            </>
          ) : (
            <>
              <CheckCircle2 className="w-4 h-4 text-green-600 dark:text-green-400 shrink-0" data-testid="status-compliant" />
              <span className="text-sm font-bold text-green-700 dark:text-green-300">Currently Compliant</span>
            </>
          )}
        </div>

        <div className="px-5 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {recommendedInfo && (
              <div className="bg-white dark:bg-slate-800 rounded-xl p-2 border border-border/50 shadow-sm shrink-0">
                <RecommendedDeviceImage
                  imageUrl={recommendedInfo.imageUrl}
                  name={recommendedInfo.name}
                />
              </div>
            )}
            <div>
              <p className="text-xs text-muted-foreground uppercase font-semibold tracking-wider mb-0.5">Recommended Upgrade</p>
              <p className="text-lg font-bold text-foreground leading-tight" data-testid="text-recommended-device">
                {recommendedInfo?.name ?? recommended}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">Ingenico TETRA Series</p>
            </div>
          </div>
          <button
            className={cn(
              "shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm transition-all",
              hasExpired
                ? "bg-red-600 hover:bg-red-700 text-white"
                : isWarning
                ? "bg-amber-600 hover:bg-amber-700 text-white"
                : "bg-primary hover:bg-primary/90 text-primary-foreground"
            )}
            data-testid="button-contact-rep"
          >
            <Phone className="w-4 h-4" />
            Contact Your Rep
          </button>
        </div>
      </div>

    </div>
  );
}
