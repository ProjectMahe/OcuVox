import Link from 'next/link';
import { Stethoscope } from 'lucide-react';

export function Header() {
  return (
    <header className="py-4 px-4 sm:px-6 lg:px-8 bg-card/80 backdrop-blur-sm sticky top-0 z-50 border-b">
      <div className="container mx-auto flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <Stethoscope className="h-7 w-7 text-primary transition-transform group-hover:rotate-[-12deg]" />
          <h1 className="text-2xl font-bold text-primary tracking-tight font-headline">
            OcuVox Analyzer
          </h1>
        </Link>
      </div>
    </header>
  );
}
