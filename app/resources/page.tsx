import { Navbar } from "@/components/layout/Navbar";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { PlayCircle, FileText } from "lucide-react";

export default function ResourcesPage() {
  return (
    <div className="min-h-screen bg-[#faf8ff]">
      <Navbar />
      <main className="pt-32 pb-20 px-6 max-w-5xl mx-auto">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-black tracking-tighter mb-6 text-slate-900">
            Free Resources
          </h1>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto">
            Get a taste of the NALARA methodology with these free sample
            problems and video breakdowns.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-16">
          <Card className="p-5 sm:p-8">
            <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center text-indigo-600 mb-6">
              <FileText className="w-6 h-6" />
            </div>
            <h3 className="text-2xl font-bold mb-4 text-slate-900">
              Sample Problem Set
            </h3>
            <p className="text-slate-600 mb-6">
              Try our curated set of Algebra and Calculus problems designed to
              test your conceptual understanding.
            </p>
            <Button variant="outline" className="w-full">
              Download PDF
            </Button>
          </Card>

          <Card className="p-5 sm:p-8">
            <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center text-red-600 mb-6">
              <PlayCircle className="w-6 h-6" />
            </div>
            <h3 className="text-2xl font-bold mb-4 text-slate-900">
              Video Masterclass
            </h3>
            <p className="text-slate-600 mb-6">
              Watch how we break down complex topics into intuitive, logical
              steps without relying on memorization.
            </p>
            <Button variant="outline" className="w-full">
              Watch on YouTube
            </Button>
          </Card>
        </div>

        <section>
          <h2 className="text-2xl font-bold mb-8 text-slate-900">
            Preview: Step-by-Step Solution
          </h2>
          <Card className="p-5 sm:p-8">
            <div className="mb-6 pb-6 border-b border-slate-100">
              <span className="text-sm font-bold text-indigo-600 uppercase tracking-widest mb-2 block">
                Question
              </span>
              <p className="text-lg font-medium text-slate-900">
                Why is the derivative of e^x just e^x?
              </p>
            </div>
            <div className="space-y-6">
              <div className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-500 shrink-0">
                  1
                </div>
                <p className="text-slate-700">
                  Think about what a derivative represents: the rate of change.
                  We are looking for a function whose rate of growth is exactly
                  equal to its current value.
                </p>
              </div>
              <div className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-500 shrink-0">
                  2
                </div>
                <p className="text-slate-700">
                  If you have $1 in a bank account that grows at 100% continuous
                  interest, the amount of money you have at time x is e^x.
                </p>
              </div>
              <div className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center font-bold text-indigo-600 shrink-0">
                  3
                </div>
                <p className="text-slate-900 font-medium">
                  Because the growth rate is defined as being proportional to
                  the current amount, the rate of change (derivative) of e^x is
                  inherently e^x.
                </p>
              </div>
            </div>
          </Card>
        </section>
      </main>
    </div>
  );
}
