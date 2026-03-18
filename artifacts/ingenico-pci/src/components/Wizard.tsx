import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, ChevronRight, AlertCircle, ArrowLeft, RotateCcw, CheckCircle2 } from "lucide-react";
import { isBefore } from "date-fns";
import { cn } from "@/lib/utils";

import { DEVICES, PROCESSORS, PART_NUMBERS, getComplianceData, getRecommendedDevice } from "@/data/pciData";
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

function ResultsView({ partNumber, device, processor }: { partNumber: string; device: DeviceFamily; processor: Processor }) {
  const complianceRecords = getComplianceData(partNumber);
  const partInfo = PART_NUMBERS.find(p => p.part === partNumber);
  const recommended = getRecommendedDevice(partNumber, device);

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
          if (diffDays <= 180) {
            isWarning = true;
          }
        }
      }
    } catch (e) {
      console.error("Failed to parse date", r.nonComplianceDate);
    }
  });

  return (
    <div className="space-y-6" data-testid="results-view">

      {/* Context Summary Header */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <svg width="200" height="200" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
            <rect x="4" y="4" width="16" height="16" rx="2" ry="2"></rect>
            <rect x="9" y="9" width="6" height="6"></rect>
            <line x1="9" y1="1" x2="9" y2="4"></line>
            <line x1="15" y1="1" x2="15" y2="4"></line>
            <line x1="9" y1="20" x2="9" y2="23"></line>
            <line x1="15" y1="20" x2="15" y2="23"></line>
            <line x1="20" y1="9" x2="23" y2="9"></line>
            <line x1="20" y1="14" x2="23" y2="14"></line>
            <line x1="1" y1="9" x2="4" y2="9"></line>
            <line x1="1" y1="14" x2="4" y2="14"></line>
          </svg>
        </div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="text-slate-400 font-medium text-sm mb-1 uppercase tracking-wider">Configuration</p>
            <h2 className="text-3xl font-bold mb-2" data-testid="text-device-name">{DEVICES.find(d => d.id === device)?.name}</h2>
            <div className="flex flex-wrap gap-3 items-center text-sm">
              <span className="bg-slate-800 px-3 py-1 rounded-full border border-slate-700">
                Part: <strong className="text-white ml-1" data-testid="text-part-number">{partNumber}</strong>
              </span>
              <span className="bg-slate-800 px-3 py-1 rounded-full border border-slate-700">
                Processor: <strong className="text-white ml-1" data-testid="text-processor">{PROCESSORS.find(p => p.id === processor)?.name}</strong>
              </span>
            </div>
          </div>

          <div className="flex gap-2">
            {partInfo.versions.map(v => (
              <div key={v} className="bg-blue-500/20 border border-blue-400 text-white px-4 py-2 rounded-xl text-center shadow-inner" data-testid={`badge-pci-version-${v}`}>
                <span className="block text-[10px] uppercase font-bold tracking-widest opacity-80 mb-0.5">PCI Version</span>
                <span className="text-2xl font-black">{v.toUpperCase()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

        {/* Compliance Rows */}
        <div className="md:col-span-2 space-y-4">
          <h3 className="text-lg font-bold px-1">Applicable P2PE Applications</h3>

          {complianceRecords.map((record, i) => {
            let isPast = false;
            let isNear = false;
            if (record.nonComplianceDate) {
              const ncDate = new Date(record.nonComplianceDate.replace(',', ''));
              if (!isNaN(ncDate.getTime())) {
                isPast = isBefore(ncDate, today);
                const diffDays = Math.ceil(Math.abs(ncDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
                if (!isPast && diffDays <= 180) isNear = true;
              }
            }

            return (
              <div key={i} className="bg-card rounded-2xl p-5 border shadow-sm hover:shadow-md transition-shadow" data-testid={`compliance-record-${i}`}>
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <Badge variant="secondary" className="mb-2 uppercase text-[10px] font-bold tracking-wider text-muted-foreground">{record.version}</Badge>
                    <h4 className="font-bold text-lg text-primary" data-testid={`text-app-name-${i}`}>{record.app}</h4>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-muted/30 p-4 rounded-xl border border-border/50">
                  <div>
                    <p className="text-xs text-muted-foreground uppercase font-semibold tracking-wider mb-1">Last Valid Date</p>
                    <p className="font-medium text-foreground" data-testid={`text-last-valid-${i}`}>{record.lastValidDate}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground uppercase font-semibold tracking-wider mb-1">Non-Compliance Date</p>
                    {record.nonComplianceDate ? (
                      <div className="flex items-center gap-2">
                        <p
                          className={cn(
                            "font-bold",
                            isPast ? "text-red-600 dark:text-red-400" : isNear ? "text-amber-600 dark:text-amber-400" : "text-foreground"
                          )}
                          data-testid={`text-noncompliance-date-${i}`}
                        >
                          {record.nonComplianceDate}
                        </p>
                        {(isPast || isNear) && (
                          <AlertCircle className={cn("w-4 h-4", isPast ? "text-red-600 dark:text-red-400" : "text-amber-600 dark:text-amber-400")} />
                        )}
                      </div>
                    ) : (
                      <p className="font-medium text-muted-foreground">Not Specified</p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Status & Recommendation Sidebar */}
        <div className="space-y-6">

          {/* Status Alert */}
          {hasExpired ? (
            <div className="bg-red-50 dark:bg-red-950/30 border-2 border-red-200 dark:border-red-800 rounded-2xl p-6 relative overflow-hidden" data-testid="status-expired">
              <AlertCircle className="w-10 h-10 text-red-600 dark:text-red-400 mb-3" />
              <h3 className="font-bold text-red-700 dark:text-red-300 text-lg mb-1">Action Required</h3>
              <p className="text-sm text-red-600 dark:text-red-400 font-medium">
                The non-compliance date for one or more P2PE applications on this device has passed.
              </p>
            </div>
          ) : isWarning ? (
            <div className="bg-amber-50 dark:bg-amber-950/30 border-2 border-amber-200 dark:border-amber-700 rounded-2xl p-6 relative overflow-hidden" data-testid="status-warning">
              <AlertCircle className="w-10 h-10 text-amber-600 dark:text-amber-400 mb-3" />
              <h3 className="font-bold text-amber-700 dark:text-amber-300 text-lg mb-1">Approaching Deadline</h3>
              <p className="text-sm text-amber-600 dark:text-amber-400 font-medium">
                The non-compliance date is within 6 months. Plan your upgrade soon.
              </p>
            </div>
          ) : (
            <div className="bg-green-50 dark:bg-green-950/30 border-2 border-green-200 dark:border-green-800 rounded-2xl p-6 relative overflow-hidden" data-testid="status-compliant">
              <CheckCircle2 className="w-10 h-10 text-green-600 dark:text-green-400 mb-3" />
              <h3 className="font-bold text-green-700 dark:text-green-300 text-lg mb-1">Currently Compliant</h3>
              <p className="text-sm text-green-600 dark:text-green-400 font-medium">
                This configuration has not yet reached its non-compliance date.
              </p>
            </div>
          )}

          {/* Recommendation */}
          <div className="bg-card rounded-2xl p-6 border shadow-sm">
            <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-3">Recommended Upgrade Path</p>
            <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 flex items-center justify-center min-h-[80px]">
              <p className="text-xl font-bold text-center text-primary" data-testid="text-recommended-device">
                {recommended}
              </p>
            </div>
            <p className="text-xs text-center text-muted-foreground mt-4">
              Contact your representative to arrange device upgrades.
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}
