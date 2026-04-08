import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, ChevronRight, AlertCircle, ArrowLeft, RotateCcw, CheckCircle2, ShieldAlert, Monitor, CalendarDays, Ban, HelpCircle, ChevronDown, ChevronUp, Info } from "lucide-react";
import { isBefore } from "date-fns";
import { cn } from "@/lib/utils";

import { DEVICES, PART_NUMBERS, getComplianceData, getRecommendedDevices } from "@/data/pciData";
import type { DeviceFamily } from "@/data/pciData";

import { DeviceCard } from "./DeviceCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import partNumberLabelImg from "@assets/Part_Number_Highlighted_1774034488702.jpg";
import ippStickerImg from "@assets/iPP320_Part_No_Sticker_1774042298872.jpg";
import isc250StickerImg from "@assets/iSC250_Part_No_Sticker_1774042552283.jpg";
import ismp4StickerImg from "@assets/iSMP4_Part_No_Sticer_1774042663755.jpg";
import ipp320FullImg from "@assets/iPP320_Part_No_Full_1774042903157.jpg";
import isc250FullImg from "@assets/iSC250_Part_No_Full_1774043158544.jpg";
import ismp4FullImg from "@assets/iSMP4_Part_No_Full_1774043301835.jpg";
import ictFullImg from "@assets/iCT_Part_no_Full_1774043441487.jpg";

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
  const [partNumber, setPartNumber] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [showLabelHint, setShowLabelHint] = useState(false);

  useEffect(() => {
    setShowLabelHint(false);
  }, [device]);

  const navigateTo = (newStep: number) => {
    setDirection(newStep > step ? 1 : -1);
    setStep(newStep);
  };

  const handleStartOver = () => {
    setDirection(-1);
    setDevice(null);
    setPartNumber(null);
    setSearchQuery("");
    setShowLabelHint(false);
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
            {step > 1 && step < 3 && (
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
                {step === 3 ? "Results" : `Step ${step} of 2`}
              </h2>
              <h1 className="text-2xl md:text-3xl font-bold text-foreground mt-1">
                {step === 1 && "Select Device Model"}
                {step === 2 && "Enter Part Number"}
                {step === 3 && "Important Compliance Dates"}
              </h1>
            </div>
          </div>
          {step === 3 && (
            <Button variant="outline" onClick={handleStartOver} className="hover-elevate" data-testid="button-start-over">
              <RotateCcw className="w-4 h-4 mr-2" /> Start Over
            </Button>
          )}
        </div>

        {/* Progress Bar */}
        {step < 3 && (
          <div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
            <div
              className="h-full bg-primary transition-all duration-500 ease-out rounded-full"
              style={{ width: `${(step / 2) * 100}%` }}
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
              <div className="max-w-2xl mx-auto flex flex-col gap-3" data-testid="step-part-number">

                {/* Label hint — collapsible image showing where to find part number */}
                <div className="bg-card rounded-2xl border shadow-sm overflow-hidden">
                  <button
                    onClick={() => setShowLabelHint(v => !v)}
                    className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left hover:bg-muted/40 transition-colors"
                    aria-expanded={showLabelHint}
                  >
                    <div className="flex items-center gap-2">
                      <HelpCircle className="w-4 h-4 text-primary shrink-0" />
                      <span className="text-sm font-medium text-foreground">Where do I find the part number?</span>
                    </div>
                    {showLabelHint
                      ? <ChevronUp className="w-4 h-4 text-muted-foreground shrink-0" />
                      : <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0" />
                    }
                  </button>
                  {showLabelHint && (
                    <div className="border-t px-4 pb-4 pt-3 bg-muted/20 space-y-3">
                      <p className="text-xs text-muted-foreground">
                        {device === 'iPP320/iPP350'
                          ? <>The part number is on the <strong>Ingenico sticker at the bottom of the back</strong> — outlined in blue below. It appears at the top of that sticker, above the serial number (e.g. <strong>IPP320-31T3494A</strong>).</>
                          : device === 'iSC Touch 250'
                          ? <>The part number is printed on the <strong>back label</strong> of the device — it appears at the top left of the sticker, highlighted in the blue box (e.g. <strong>ISC250-31T2591B</strong>).</>
                          : device === 'iSMP4'
                          ? <>The part number is printed on the <strong>label on the back</strong> of the device — it appears in large text between the two barcodes, highlighted in the blue box (e.g. <strong>IMP627 11P3554C</strong>).</>
                          : device === 'iCT220/iCT250'
                          ? <>The part number is on the <strong>Ingenico sticker at the bottom of the back</strong> — outlined in blue below. It appears as the first line on the sticker, above the serial number (e.g. <strong>ICT250-11T2197A</strong>).</>
                          : <>The part number is printed on the <strong>back label</strong> of the device, below the barcode — highlighted in blue below.</>
                        }
                      </p>

                      <div className="flex flex-col sm:flex-row gap-3 items-start">
                        <div className="flex-1 min-w-0">
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5 text-center">Back of device</p>
                          <img
                            src={
                              device === 'iPP320/iPP350' ? ipp320FullImg :
                              device === 'iSC Touch 250' ? isc250FullImg :
                              device === 'iSMP4' ? ismp4FullImg :
                              ictFullImg
                            }
                            alt={`Back of the ${device} showing the label location outlined in blue`}
                            className="w-full max-w-[180px] mx-auto rounded-xl border shadow-sm object-contain"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5 text-center">Label close-up</p>
                          <img
                            src={
                              device === 'iPP320/iPP350' ? ippStickerImg :
                              device === 'iSC Touch 250' ? isc250StickerImg :
                              device === 'iSMP4' ? ismp4StickerImg :
                              partNumberLabelImg
                            }
                            alt={`Close-up of the ${device} part number label`}
                            className="w-full max-w-[180px] mx-auto rounded-xl border shadow-sm object-contain"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Search card */}
                <div className="bg-card rounded-2xl shadow-xl border overflow-hidden flex flex-col h-[480px]">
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
                              navigateTo(3);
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

                  {/* Unknown option — fixed at the bottom of the card */}
                  <div className="border-t bg-muted/20">
                    <div
                      onClick={() => {
                        setPartNumber('UNKNOWN');
                        navigateTo(3);
                      }}
                      data-testid="part-number-unknown"
                      className="flex items-center justify-between px-4 py-3.5 cursor-pointer hover:bg-muted/40 transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <HelpCircle className="w-4 h-4 text-muted-foreground shrink-0" />
                        <span className="text-sm font-medium text-muted-foreground">
                          Part number unknown / not sure
                        </span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-muted-foreground/50" />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {step === 3 && partNumber && device && (
              <ResultsView
                partNumber={partNumber}
                device={device}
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

function ResultsView({ partNumber, device }: { partNumber: string; device: DeviceFamily }) {
  const [isTokenizer, setIsTokenizer] = useState(false);
  const [isThirdParty, setIsThirdParty] = useState(false);

  const complianceRecords = getComplianceData(partNumber);
  const partInfo = PART_NUMBERS.find(p => p.part === partNumber);
  const recommendedList = getRecommendedDevices(partNumber, device);

  if (partNumber === 'UNKNOWN') {
    const unknownRecommendedList = getRecommendedDevices('UNKNOWN', device);
    return (
      <div className="space-y-4" data-testid="results-view-unknown">

        {/* Configuration header */}
        <div className="bg-slate-900 text-white rounded-2xl px-5 py-4 shadow-lg">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
            {/* Device name + part + PCI badge (mobile: side by side in top row) */}
            <div className="min-w-0 flex items-start justify-between sm:block gap-3">
              <div className="min-w-0">
                <p className="text-slate-400 text-xs font-semibold uppercase tracking-widest mb-0.5">Configuration</p>
                <h2 className="text-2xl font-bold leading-tight">{DEVICES.find(d => d.id === device)?.name}</h2>
                <div className="flex flex-wrap gap-2 mt-2 text-xs">
                  <span className="bg-slate-800 px-2.5 py-1 rounded-full border border-slate-700 text-slate-400 italic">
                    Part number unknown
                  </span>
                </div>
              </div>
              {/* PCI unknown badge — mobile only */}
              <div className="bg-slate-700 border border-slate-500 text-slate-300 px-3 py-1.5 rounded-xl text-center shrink-0 sm:hidden">
                <span className="block text-[9px] uppercase font-bold tracking-widest opacity-70">PCI</span>
                <span className="text-xl font-black leading-none">?</span>
              </div>
            </div>

            {/* Device Lifecycle Milestones */}
            <div className="border-t border-slate-700/60 pt-3 sm:border-t-0 sm:border-l sm:border-r sm:border-slate-700/60 sm:px-5 sm:py-1 sm:shrink-0" data-testid="lifecycle-milestones">
              <p className="text-slate-500 text-[10px] font-semibold uppercase tracking-widest mb-2 flex items-center gap-1.5">
                <CalendarDays className="w-3 h-3" /> Device Lifecycle
              </p>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
                <div className="flex items-center gap-1.5 whitespace-nowrap">
                  <div className="w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0" />
                  <span className="text-slate-400">No further bug fixes</span>
                </div>
                <span className="text-slate-300 font-semibold whitespace-nowrap">Dec 31, 2027</span>
                <div className="flex items-center gap-1.5 whitespace-nowrap">
                  <div className="w-1.5 h-1.5 rounded-full bg-red-400 shrink-0" />
                  <span className="text-slate-400">Hardware inoperable</span>
                </div>
                <span className="text-red-400 font-semibold whitespace-nowrap">Oct 7, 2029</span>
              </div>
            </div>

            {/* PCI unknown badge — desktop only */}
            <div className="hidden sm:block bg-slate-700 border border-slate-500 text-slate-300 px-3 py-1.5 rounded-xl text-center shrink-0">
              <span className="block text-[9px] uppercase font-bold tracking-widest opacity-70">PCI</span>
              <span className="text-xl font-black leading-none">?</span>
            </div>
          </div>
        </div>

        {/* Unknown warning */}
        {device === 'iSMP4' ? (
          <>
            <div className="rounded-2xl border-2 border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800/40 overflow-hidden shadow-sm">
              <div className="px-5 py-2.5 border-b border-slate-300 dark:border-slate-600 bg-slate-100/80 dark:bg-slate-800/60 flex items-center gap-2">
                <Info className="w-4 h-4 text-primary dark:text-primary/80 shrink-0" />
                <span className="text-sm font-bold text-slate-700 dark:text-slate-200">Part Number Unknown — Treat as PCI V4</span>
              </div>
              <div className="px-5 py-4 space-y-2">
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Because the part number could not be identified, this device should be treated as <strong>PCI V4</strong>.
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  <strong>PCI V4 non-compliance date: November 13, 2027</strong> — devices may still process transactions but will no longer qualify under a P2PE solution for reduced PCI DSS scope after this date.
                </p>
                <p className="text-sm text-slate-700 dark:text-slate-300 font-semibold">
                  Plan your upgrade before the November 2027 deadline.
                </p>
              </div>
            </div>
            <div className="rounded-2xl border-2 border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-950/20 overflow-hidden shadow-sm">
              <div className="px-5 py-2.5 border-b border-green-200 dark:border-green-800 bg-green-100/60 dark:bg-green-900/30 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-600 dark:text-green-400 shrink-0" />
                <span className="text-sm font-bold text-green-700 dark:text-green-300">Upgrade Option</span>
              </div>
              <div className="px-5 py-4">
                <p className="text-xs text-muted-foreground uppercase font-semibold tracking-wider mb-3">Recommended Upgrades</p>
                <div className="grid grid-cols-2 gap-3">
                  {unknownRecommendedList.map(info => (
                    <div key={info.name} className="flex items-center gap-3">
                      <div className="bg-white dark:bg-slate-800 rounded-xl p-2 border border-border/50 shadow-sm shrink-0">
                        <RecommendedDeviceImage imageUrl={info.imageUrl} name={info.name} />
                      </div>
                      <div>
                        <p className="text-base font-bold text-foreground leading-tight">{info.name}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{info.brand}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="rounded-2xl border-2 border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800/40 overflow-hidden shadow-sm">
              <div className="px-5 py-2.5 border-b border-slate-300 dark:border-slate-600 bg-slate-100/80 dark:bg-slate-800/60 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-primary dark:text-primary/80 shrink-0" />
                <span className="text-sm font-bold text-slate-700 dark:text-slate-200">Part Number Unknown — Treat as PCI V3</span>
              </div>
              <div className="px-5 py-4 space-y-2">
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Because the part number could not be identified, per compliance guidelines this device should be treated as <strong>PCI V3</strong> — the most restrictive scenario.
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  <strong>PCI V3 non-compliance date: April 30, 2026</strong> — this deadline has passed. Devices may still process transactions but no longer qualify under a P2PE solution for reduced PCI DSS scope.
                </p>
                <p className="text-sm text-red-700 dark:text-red-400 font-semibold">
                  Action: Begin upgrade planning immediately.
                </p>
              </div>
            </div>
            <div className="rounded-2xl border-2 border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/20 overflow-hidden shadow-sm">
              <div className="px-5 py-2.5 border-b border-red-200 dark:border-red-800 bg-red-100/60 dark:bg-red-900/30 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
                <span className="text-sm font-bold text-red-700 dark:text-red-300">Action Required — Begin Upgrades Immediately</span>
              </div>
              <div className="px-5 py-4">
                <p className="text-xs text-muted-foreground uppercase font-semibold tracking-wider mb-3">Recommended Upgrades</p>
                <div className="grid grid-cols-2 gap-3">
                  {unknownRecommendedList.map(info => (
                    <div key={info.name} className="flex items-center gap-3">
                      <div className="bg-white dark:bg-slate-800 rounded-xl p-2 border border-border/50 shadow-sm shrink-0">
                        <RecommendedDeviceImage imageUrl={info.imageUrl} name={info.name} />
                      </div>
                      <div>
                        <p className="text-base font-bold text-foreground leading-tight">{info.name}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{info.brand}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}

      </div>
    );
  }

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
  let hasExpiredV3 = false;

  complianceRecords.forEach(r => {
    if (!r.nonComplianceDate) return;
    const ncDate = new Date(r.nonComplianceDate.replace(',', ''));
    if (isNaN(ncDate.getTime())) return;
    if (isBefore(ncDate, today)) {
      hasExpired = true;
      if (r.version === 'v3') hasExpiredV3 = true;
    } else {
      const diffDays = Math.ceil((ncDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      if (diffDays <= 180) isWarning = true;
    }
  });


  // Group compliance records by non-compliance date
  const groupedByDate = new Map<string, typeof complianceRecords>();
  complianceRecords.forEach(r => {
    const key = r.nonComplianceDate ?? 'N/A';
    if (!groupedByDate.has(key)) groupedByDate.set(key, []);
    groupedByDate.get(key)!.push(r);
  });

  // Sort groups ascending by date (soonest deadlines first), N/A last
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
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
          {/* Device name + part + PCI badge (mobile: side by side in top row) */}
          <div className="min-w-0 flex items-start justify-between sm:block gap-3">
            <div className="min-w-0">
              <p className="text-slate-400 text-xs font-semibold uppercase tracking-widest mb-0.5">Configuration</p>
              <h2 className="text-2xl font-bold leading-tight" data-testid="text-device-name">
                {DEVICES.find(d => d.id === device)?.name}
              </h2>
              <div className="flex flex-wrap gap-2 mt-2 text-xs">
                <span className="bg-slate-800 px-2.5 py-1 rounded-full border border-slate-700 text-slate-200">
                  <span className="text-slate-400">Part</span>{' '}
                  <strong data-testid="text-part-number">{partNumber}</strong>
                </span>
              </div>
            </div>
            {/* PCI badges — mobile only (top-right corner) */}
            <div className="flex gap-2 shrink-0 sm:hidden">
              {partInfo.versions.map(v => (
                <div key={v} className="bg-teal-500/25 border border-teal-400 text-white px-3 py-1.5 rounded-xl text-center">
                  <span className="block text-[9px] uppercase font-bold tracking-widest opacity-70">PCI</span>
                  <span className="text-xl font-black leading-none">{v.toUpperCase()}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Device Lifecycle Milestones */}
          <div className="border-t border-slate-700/60 pt-3 sm:border-t-0 sm:border-l sm:border-r sm:border-slate-700/60 sm:px-5 sm:py-1 sm:shrink-0" data-testid="lifecycle-milestones">
            <p className="text-slate-500 text-[10px] font-semibold uppercase tracking-widest mb-2 flex items-center gap-1.5">
              <CalendarDays className="w-3 h-3" /> Device Lifecycle
            </p>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
              <div className="flex items-center gap-1.5 whitespace-nowrap">
                <div className="w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0" />
                <span className="text-slate-400">No further bug fixes</span>
              </div>
              <span className="text-slate-300 font-semibold whitespace-nowrap">Dec 31, 2027</span>
              <div className="flex items-center gap-1.5 whitespace-nowrap">
                <div className="w-1.5 h-1.5 rounded-full bg-red-400 shrink-0" />
                <span className="text-slate-400">Hardware inoperable</span>
              </div>
              <span className="text-red-400 font-semibold whitespace-nowrap">Oct 7, 2029</span>
            </div>
          </div>

          {/* PCI version badges — desktop only */}
          <div className="hidden sm:flex gap-2 shrink-0">
            {partInfo.versions.map(v => (
              <div
                key={v}
                className="bg-teal-500/25 border border-teal-400 text-white px-3 py-1.5 rounded-xl text-center"
                data-testid={`badge-pci-version-${v}`}
              >
                <span className="block text-[9px] uppercase font-bold tracking-widest opacity-70">PCI</span>
                <span className="text-xl font-black leading-none">{v.toUpperCase()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* P2PE Compliance Deadlines — grouped by date */}
      <div className="bg-card rounded-2xl border shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b bg-muted/30">
          <h3 className="text-base font-semibold text-foreground">P2PE Compliance Deadlines</h3>
          <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">
            After these dates, devices may continue to process transactions but will no longer qualify under a P2PE Solution for reduced PCI DSS validation. Merchants may need to complete a more extensive PCI Self-Assessment Questionnaire (SAQ).
          </p>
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

            const hasCIT16 = records.some(r => r.showRootCertNote);

            return (
              <div key={groupIdx} data-testid={`compliance-record-${groupIdx}`}>
                <div className="flex items-center justify-between gap-4 px-5 py-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={cn(
                      "w-2 h-2 rounded-full shrink-0",
                      isPast ? "bg-red-500" : isNear ? "bg-slate-400" : dateKey === 'N/A' ? "bg-slate-400" : "bg-green-500"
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
                          <AlertCircle className={cn("w-3.5 h-3.5 shrink-0", isPast ? "text-red-500" : "text-slate-400")} />
                        )}
                        <span
                          className={cn(
                            "text-sm font-semibold",
                            isPast ? "text-red-600 dark:text-red-400" : isNear ? "text-slate-600 dark:text-slate-400" : "text-foreground"
                          )}
                          data-testid={`text-noncompliance-date-${groupIdx}`}
                        >
                          {dateKey}
                        </span>
                      </>
                    )}
                  </div>
                </div>
                {hasCIT16 && (
                  <div
                    className="border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 px-5 py-2.5 flex items-start gap-2"
                    data-testid="root-cert-alert"
                  >
                    <ShieldAlert className="w-3.5 h-3.5 text-primary dark:text-primary/80 shrink-0 mt-0.5" />
                    <div className="text-xs space-y-0.5">
                      <p className="font-bold text-slate-700 dark:text-slate-200">Root Certificate Update Required</p>
                      <p className="text-slate-600 dark:text-slate-300">
                        Mandatory software update for app version <strong>CIT 1.6.x</strong>. Devices must stay connected to power and network during the update.
                        Deployment window: <strong>April 6–10, 2026</strong> · Inoperable if not updated by: <strong>May 3, 2026</strong>
                      </p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 3rd Party Processor checkbox — below P2PE Deadlines */}
      <div className="bg-card rounded-2xl border shadow-sm overflow-hidden" data-testid="processor-section">
        <label className="flex items-center gap-3 px-5 py-3.5 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={isThirdParty}
            onChange={e => setIsThirdParty(e.target.checked)}
            className="w-4 h-4 rounded accent-primary cursor-pointer"
            data-testid="checkbox-third-party"
          />
          <Ban className="w-4 h-4 text-muted-foreground shrink-0" />
          <span className="text-sm font-medium text-foreground">
            3rd Party Processor (Vantiv, TSYS, North/North, etc...)
          </span>
        </label>

        {isThirdParty && (
          <div className="border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 px-5 py-3.5" data-testid="third-party-processor-alert">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-4 h-4 text-primary dark:text-primary/80 mt-0.5 shrink-0" />
              <div className="space-y-1">
                <p className="text-sm font-bold text-slate-700 dark:text-slate-200">Third-Party Processor — Action Required</p>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Ingenico Tetra devices are certified only for <strong>RPCT/North</strong> and <strong>RPCT/South</strong>. Configurations such as North/North, TSYS, and Vantiv are not supported.
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  <strong>Action:</strong> Merchant must be repapered to an RPCT/North or RPCT/South and purchase a new Ingenico Tetra terminal.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Desktop / Web Tokenizer toggle */}
      <div className="bg-card rounded-2xl border shadow-sm overflow-hidden" data-testid="tokenizer-section">
        <label className="flex items-center gap-3 px-5 py-3.5 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={isTokenizer}
            onChange={e => setIsTokenizer(e.target.checked)}
            className="w-4 h-4 rounded accent-primary cursor-pointer"
            data-testid="checkbox-tokenizer"
          />
          <Monitor className="w-4 h-4 text-muted-foreground shrink-0" />
          <span className="text-sm font-medium text-foreground">
            Using Desktop Tokenizer or Web Tokenizer?
          </span>
        </label>

        {isTokenizer && (
          <div className="border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 px-5 py-3.5" data-testid="tokenizer-callout">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-4 h-4 text-primary dark:text-primary/80 mt-0.5 shrink-0" />
              <div className="space-y-1">
                <p className="text-sm font-bold text-slate-700 dark:text-slate-200">Desktop &amp; Web Tokenizer — Action Required</p>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  These legacy solutions are not supported with Ingenico Tetra devices.
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  <strong>Action:</strong> Requires reintegration to <strong>CardPointe Integrated Terminal</strong> and a new Ingenico Tetra device.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Recommended Upgrade Path — visual + status + CTA */}
      <div className={cn(
        "rounded-2xl border-2 overflow-hidden shadow-sm",
        hasExpired
          ? "border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/20"
          : isWarning
          ? "border-yellow-300 dark:border-yellow-700 bg-white dark:bg-slate-900"
          : "border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-950/20"
      )}>
        <div className={cn(
          "px-5 py-2.5 border-b flex items-center gap-2",
          hasExpired
            ? "border-red-200 dark:border-red-800 bg-red-100/60 dark:bg-red-900/30"
            : isWarning
            ? "border-yellow-300 dark:border-yellow-700 bg-yellow-100 dark:bg-yellow-900/40"
            : "border-green-200 dark:border-green-800 bg-green-100/60 dark:bg-green-900/30"
        )}>
          {hasExpired ? (
            <>
              <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" data-testid="status-expired" />
              <span className="text-sm font-bold text-red-700 dark:text-red-300">
                {hasExpiredV3 ? "Action Required — Begin Upgrades Immediately" : "Action Required — Upgrade Now"}
              </span>
            </>
          ) : isWarning ? (
            <>
              <AlertCircle className="w-4 h-4 text-yellow-600 dark:text-yellow-400 shrink-0" data-testid="status-warning" />
              <span className="text-sm font-bold text-yellow-800 dark:text-yellow-300">Approaching Deadline — Plan Upgrade Soon</span>
            </>
          ) : (
            <>
              <CheckCircle2 className="w-4 h-4 text-green-600 dark:text-green-400 shrink-0" data-testid="status-compliant" />
              <span className="text-sm font-bold text-green-700 dark:text-green-300">Upgrade Option</span>
            </>
          )}
        </div>

        <div className="px-5 py-4">
          <p className="text-xs text-muted-foreground uppercase font-semibold tracking-wider mb-3">Recommended Upgrades</p>
          <div className="grid grid-cols-2 gap-3">
            {recommendedList.map((info, i) => (
              <div key={info.name} className="flex items-center gap-3">
                <div className="bg-white dark:bg-slate-800 rounded-xl p-2 border border-border/50 shadow-sm shrink-0">
                  <RecommendedDeviceImage imageUrl={info.imageUrl} name={info.name} />
                </div>
                <div>
                  <p
                    className="text-base font-bold text-foreground leading-tight"
                    data-testid={i === 0 ? "text-recommended-device" : undefined}
                  >
                    {info.name}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">{info.brand}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

    </div>
  );
}
