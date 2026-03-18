import { Wizard } from "@/components/Wizard";
import { ShieldCheck } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-background selection:bg-primary/20">
      {/* Navbar */}
      <header className="border-b bg-card/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-primary p-2 rounded-xl text-primary-foreground shadow-sm">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-display font-bold text-lg leading-none">PCI Identifier</h1>
              <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">Ingenico Tellium</p>
            </div>
          </div>
          
          <div className="text-sm font-medium text-muted-foreground hidden sm:block">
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
