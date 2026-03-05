import React from "react";
import Navbar from "./Navbar";
import { Toaster } from "@/components/ui/toaster";

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen bg-background flex flex-col font-sans">
      <Navbar />

      <main className="flex-1 overflow-x-hidden">
        {children}
      </main>

      <footer className="border-t py-8 bg-muted/40 mt-12">
        <div className="container mx-auto px-4 text-center">
          <p className="text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} FusionApp. Barcha huquqlar himoyalangan.
          </p>

          <div className="flex justify-center gap-4 mt-4 text-xs text-muted-foreground">
            <a href="#" className="hover:text-primary transition-colors">
              Yordam
            </a>
            <a href="#" className="hover:text-primary transition-colors">
              Maxfiylik siyosati
            </a>
            <a href="#" className="hover:text-primary transition-colors">
              Bog&apos;lanish
            </a>
          </div>
        </div>
      </footer>

      {/* Toastlar global ishlashi uchun */}
      <Toaster />
    </div>
  );
};

export default Layout;