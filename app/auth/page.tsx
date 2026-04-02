import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import Link from "next/link";

export default function AuthPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-[#faf8ff]">
      <div className="mb-12 text-center">
        <Link href="/">
          <h1 className="text-3xl font-black tracking-tighter text-indigo-600 uppercase mb-2">
            NALARA
          </h1>
        </Link>
        <p className="text-slate-500 font-medium tracking-tight">
          The Intellectual Sanctuary
        </p>
      </div>

      <Card className="w-full max-w-md p-8 flex flex-col items-center gap-8">
        <div className="text-center">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 mb-2">
            Welcome Back
          </h2>
          <p className="text-sm text-slate-500 px-4">
            Enter your credentials to continue your path to mathematical
            mastery.
          </p>
        </div>

        <Link href="/dashboard" className="w-full">
          <Button
            variant="secondary"
            className="w-full py-6 text-base shadow-sm"
          >
            <svg
              className="w-5 h-5 mr-3"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                fill="#4285F4"
              ></path>
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
              ></path>
              <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                fill="#FBBC05"
              ></path>
              <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                fill="#EA4335"
              ></path>
            </svg>
            Continue with Google
          </Button>
        </Link>

        <div className="w-full flex items-center gap-4">
          <div className="h-px flex-grow bg-slate-200"></div>
          <span className="text-xs font-bold tracking-widest uppercase text-slate-400">
            OR
          </span>
          <div className="h-px flex-grow bg-slate-200"></div>
        </div>

        <div className="w-full space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-slate-500 ml-4">
              Email Address
            </label>
            <input
              type="email"
              placeholder="name@example.com"
              className="w-full py-4 px-6 bg-slate-50 border border-slate-200 rounded-full focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
            />
          </div>
          <div className="space-y-2">
            <div className="flex justify-between items-center px-4">
              <label className="text-xs font-bold uppercase tracking-widest text-slate-500">
                Password
              </label>
              <a
                href="#"
                className="text-[10px] font-bold uppercase tracking-widest text-indigo-600"
              >
                Forgot?
              </a>
            </div>
            <input
              type="password"
              placeholder="••••••••"
              className="w-full py-4 px-6 bg-slate-50 border border-slate-200 rounded-full focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
            />
          </div>
        </div>

        <Link href="/dashboard" className="w-full">
          <Button className="w-full py-4 text-lg rounded-full">Sign In</Button>
        </Link>
      </Card>

      <div className="mt-8 text-center">
        <p className="text-sm text-slate-500">
          Don&apos;t have an account?{" "}
          <a
            href="#"
            className="text-indigo-600 font-bold hover:underline ml-1"
          >
            Sign up
          </a>
        </p>
      </div>
    </div>
  );
}
