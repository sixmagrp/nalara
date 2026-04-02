import Link from "next/link";
import { Button } from "@/components/ui/Button";

export function Navbar() {
  return (
    <header className="fixed top-0 w-full px-6 py-4 flex justify-between items-center bg-white/80 backdrop-blur-xl z-50 border-b border-slate-100">
      <Link
        href="/"
        className="text-2xl font-black tracking-tighter text-indigo-600"
      >
        NALARA
      </Link>
      <nav className="hidden md:flex items-center gap-8 font-medium text-slate-600">
        <Link href="/about" className="hover:text-indigo-600 transition-colors">
          About
        </Link>
        <Link
          href="/resources"
          className="hover:text-indigo-600 transition-colors"
        >
          Resources
        </Link>
      </nav>
      <div className="flex items-center gap-4">
        <Link href="/auth">
          <Button variant="ghost" className="hidden md:inline-flex">
            Log in
          </Button>
        </Link>
        <Link href="/auth">
          <Button>Get Started</Button>
        </Link>
      </div>
    </header>
  );
}
