import { Navbar } from "@/components/layout/Navbar";
import { Card } from "@/components/ui/Card";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#faf8ff]">
      <Navbar />
      <main className="pt-32 pb-20 px-6 max-w-3xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-black tracking-tighter mb-8 text-slate-900">
          About NALARA
        </h1>

        <div className="space-y-12 text-lg text-slate-700 leading-relaxed">
          <section>
            <h2 className="text-2xl font-bold text-slate-900 mb-4">
              Our Philosophy
            </h2>
            <p className="mb-4">
              At NALARA, we believe that mathematics is not a spectator sport,
              nor is it a test of memory. It is a fundamental way of thinking
              about the world. When students are forced to memorize formulas
              without understanding their derivation, we rob them of the joy of
              discovery.
            </p>
            <p>
              Our platform is built on the principle of{" "}
              <strong>productive struggle</strong>. We don&apos;t want to give
              you the answer; we want to give you the tools to find it yourself.
            </p>
          </section>

          <section>
            <Card className="p-8 bg-indigo-50 border-none">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                The Origin Story
              </h2>
              <p className="mb-4">
                &quot;I spent years tutoring students who were brilliant but
                convinced they were &apos;bad at math&apos;. The problem
                wasn&apos;t their intelligence; it was the system. They were
                taught to pattern-match instead of reason.&quot;
              </p>
              <p>
                NALARA was born out of a desire to scale that &quot;aha!&quot;
                moment—the moment when a student stops trying to remember what
                to do, and starts figuring out what makes sense.
              </p>
              <p className="mt-6 font-bold text-slate-900">— Founder, NALARA</p>
            </Card>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-slate-900 mb-4">
              Our Mission
            </h2>
            <p>
              To democratize access to high-quality, thought-provoking
              mathematical education. We envision a world where every student
              has access to a patient, Socratic tutor that guides them toward
              true understanding.
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
