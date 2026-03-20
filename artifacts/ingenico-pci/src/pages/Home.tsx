import { Wizard } from "@/components/Wizard";
import { ShieldCheck } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-background selection:bg-primary/20">
      {/* Navbar — CardConnect navy brand bar */}
      <header className="bg-primary text-primary-foreground sticky top-0 z-50 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-white/15 p-2 rounded-lg text-white shadow-sm">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-display font-bold text-lg leading-none text-white">PCI Identifier</h1>
              <p className="text-[10px] text-white/60 uppercase tracking-widest font-bold">Ingenico Telium</p>
            </div>
          </div>
          
          <div className="text-sm font-medium text-white/70 hidden sm:block">
            Compliance Lookup Tool
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 py-12 px-4 sm:px-6 lg:px-8">
        <Wizard />
      </main>

      {/* Footer */}
      <footer className="border-t bg-card py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm text-muted-foreground">
          <p>This is a utility tool for identifying PCI version and compliance dates based on device part numbers.</p>
          <p className="mt-2">Dates and recommendations are derived from standard compliance tables. Always verify with official documentation.</p>
        </div>
      </footer>
    </div>
  );
}
