import Link from 'next/link';
import { ArrowLeft, User, Pencil, ShieldCheck, Award, BookOpen, Plus, Bell, Gift } from 'lucide-react';

export default function EditProfilePage() {
  return (
    <div className="min-h-screen bg-[#faf8ff] text-[#131b2e] pb-24 font-sans">
      <header className="sticky top-0 bg-[#faf8ff]/80 backdrop-blur-xl z-50 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/profile" className="p-2 -ml-2 text-[#131b2e] hover:bg-[#f2f3ff] rounded-full transition-colors">
            <ArrowLeft className="w-6 h-6" />
          </Link>
          <span className="text-2xl font-black tracking-tighter text-indigo-600">NALARA</span>
        </div>
        <div className="w-9 h-9 rounded-full bg-[#f2f3ff] flex items-center justify-center text-[#2a14b4]">
          <User className="w-5 h-5" />
        </div>
      </header>

      <main className="px-6 max-w-md mx-auto mt-8 space-y-10">
        <div className="flex flex-col items-center">
          <div className="relative mb-4">
            <div className="w-32 h-32 rounded-[2.5rem] bg-[#131b2e] overflow-hidden shadow-[0_20px_40px_rgba(19,27,46,0.06)]">
              <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Alex&backgroundColor=131b2e" alt="Profile" className="w-full h-full object-cover opacity-80" />
            </div>
            <button className="absolute -bottom-2 -right-2 w-10 h-10 bg-[#2a14b4] text-white rounded-full flex items-center justify-center shadow-[0_10px_20px_rgba(42,20,180,0.3)] hover:bg-[#4338ca] transition-colors">
              <Pencil className="w-5 h-5" />
            </button>
          </div>
          <h1 className="text-3xl font-black tracking-tight text-[#131b2e]">Alex Mercer</h1>
          <p className="text-[#464554] font-medium mt-1">Scholar ID: #44920</p>
        </div>

        <section className="bg-white rounded-[2.5rem] p-8 shadow-[0_20px_40px_rgba(19,27,46,0.06)]">
          <h2 className="text-xl font-bold text-[#131b2e] mb-6">Identity & Reach</h2>
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-bold text-[#464554] mb-2 ml-4">Full Name</label>
              <input type="text" defaultValue="Alex Mercer" className="w-full bg-[#f2f3ff] text-[#131b2e] font-medium rounded-[2rem] px-6 py-4 focus:outline-none focus:bg-white focus:shadow-[0_20px_40px_rgba(19,27,46,0.06)] transition-all" />
            </div>
            <div>
              <label className="block text-sm font-bold text-[#464554] mb-2 ml-4">Email Address (Read-only)</label>
              <div className="w-full bg-[#f2f3ff] text-[#464554] font-medium rounded-[2rem] px-6 py-4 flex items-center justify-between opacity-70">
                <span>alex.mercer@axiom.edu</span>
                <ShieldCheck className="w-5 h-5" />
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white rounded-[2.5rem] p-8 shadow-[0_20px_40px_rgba(19,27,46,0.06)]">
          <h2 className="text-xl font-bold text-[#131b2e] mb-6">Security</h2>
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-bold text-[#464554] mb-2 ml-4">Password</label>
              <div className="w-full bg-[#f2f3ff] text-[#464554] font-medium rounded-[2rem] px-6 py-4 flex items-center justify-between">
                <span className="tracking-widest font-black mt-1">••••••••••••</span>
                <button className="bg-white text-[#2a14b4] px-5 py-2 rounded-full text-sm font-bold shadow-sm hover:shadow-md hover:-translate-y-0.5 active:scale-95 transition-all">
                  Change
                </button>
              </div>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-bold text-[#131b2e] mb-6 px-2">Scholar Level</h2>
          <div className="space-y-4">
            <div className="bg-[#f2f3ff] rounded-[2rem] p-6 flex items-start gap-4">
              <BookOpen className="w-6 h-6 text-[#2a14b4] shrink-0" />
              <div>
                <h3 className="font-bold text-[#131b2e]">Novice</h3>
                <p className="text-sm text-[#464554] mt-1">Foundational axioms</p>
              </div>
            </div>
            <div className="bg-gradient-to-br from-[#2a14b4] to-[#4338ca] rounded-[2rem] p-6 flex items-start gap-4 text-white shadow-[0_20px_40px_rgba(42,20,180,0.2)]">
              <Award className="w-6 h-6 shrink-0" />
              <div>
                <h3 className="font-bold">Specialist</h3>
                <p className="text-sm text-white/80 mt-1">Advanced derivation</p>
              </div>
            </div>
            <div className="bg-[#f2f3ff] rounded-[2rem] p-6 flex items-start gap-4 opacity-60">
              <Award className="w-6 h-6 text-[#131b2e] shrink-0" />
              <div>
                <h3 className="font-bold text-[#131b2e]">Master</h3>
                <p className="text-sm text-[#464554] mt-1">Theoretic architecture</p>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white rounded-[2.5rem] p-8 shadow-[0_20px_40px_rgba(19,27,46,0.06)]">
          <h2 className="text-xl font-bold text-[#131b2e] mb-6">Intellectual Interests</h2>
          <div className="flex flex-wrap gap-3">
            <span className="bg-[#2a14b4] text-white px-5 py-2.5 rounded-full text-sm font-medium flex items-center gap-2">Algebra <span className="opacity-60 text-xs cursor-pointer hover:opacity-100 transition-opacity">✕</span></span>
            <span className="bg-[#2a14b4] text-white px-5 py-2.5 rounded-full text-sm font-medium flex items-center gap-2">Calculus <span className="opacity-60 text-xs cursor-pointer hover:opacity-100 transition-opacity">✕</span></span>
            <span className="bg-[#2a14b4] text-white px-5 py-2.5 rounded-full text-sm font-medium flex items-center gap-2">Set Theory <span className="opacity-60 text-xs cursor-pointer hover:opacity-100 transition-opacity">✕</span></span>
            <button className="bg-[#f2f3ff] text-[#2a14b4] px-5 py-2.5 rounded-full text-sm font-bold flex items-center gap-2 hover:bg-[#e0e4ff] transition-colors"><Plus className="w-4 h-4" /> Add Topic</button>
          </div>
        </section>

        <section className="bg-white rounded-[2.5rem] p-8 shadow-[0_20px_40px_rgba(19,27,46,0.06)]">
          <h2 className="text-xl font-bold text-[#131b2e] mb-6">Rewards Display</h2>
          <p className="text-sm text-[#464554] mb-6">Choose which achievements to showcase on your public profile.</p>
          <div className="space-y-4">
            <label className="flex items-center gap-4 p-5 rounded-[2rem] bg-gradient-to-br from-[#2a14b4] to-[#4338ca] text-white shadow-[0_20px_40px_rgba(42,20,180,0.2)] cursor-pointer transition-all">
              <div className="w-6 h-6 rounded-full border-4 border-white/30 flex items-center justify-center shrink-0">
                <div className="w-2.5 h-2.5 bg-white rounded-full"></div>
              </div>
              <div className="flex-1">
                <h3 className="font-bold">Top 5% Thinker</h3>
                <p className="text-sm text-white/80">Calculus Module</p>
              </div>
              <Gift className="w-6 h-6 text-white/80" />
            </label>
            <label className="flex items-center gap-4 p-5 rounded-[2rem] bg-[#f2f3ff] hover:bg-[#e0e4ff] cursor-pointer transition-all">
              <div className="w-6 h-6 rounded-full border-2 border-[#131b2e]/20 flex items-center justify-center shrink-0">
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-[#131b2e]">7-Day Streak</h3>
                <p className="text-sm text-[#464554]">Consistent Practice</p>
              </div>
              <Gift className="w-6 h-6 text-[#131b2e]/40" />
            </label>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-bold text-[#131b2e] mb-6 px-2">Notifications</h2>
          <div className="space-y-4">
            <div className="bg-white rounded-[2.5rem] p-6 shadow-[0_20px_40px_rgba(19,27,46,0.06)] flex items-center justify-between cursor-pointer">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-[#f2f3ff] flex items-center justify-center text-[#2a14b4] shrink-0">
                  <Bell className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-[#131b2e]">Push Notifications</h3>
                  <p className="text-sm text-[#464554] mt-1">Daily practice reminders</p>
                </div>
              </div>
              <div className="w-14 h-8 bg-[#2a14b4] rounded-full relative shrink-0 transition-colors shadow-[0_10px_20px_rgba(42,20,180,0.2)]">
                <div className="w-6 h-6 bg-white rounded-full absolute right-1 top-1 shadow-sm transition-transform"></div>
              </div>
            </div>

            <div className="bg-white rounded-[2.5rem] p-6 shadow-[0_20px_40px_rgba(19,27,46,0.06)] flex items-center justify-between cursor-pointer">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-[#f2f3ff] flex items-center justify-center text-[#131b2e] shrink-0 opacity-60">
                  <Bell className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-[#131b2e]">Email Digest</h3>
                  <p className="text-sm text-[#464554] mt-1">Weekly progress reports</p>
                </div>
              </div>
              <div className="w-14 h-8 bg-[#f2f3ff] rounded-full relative shrink-0 transition-colors">
                <div className="w-6 h-6 bg-white rounded-full absolute left-1 top-1 shadow-sm transition-transform"></div>
              </div>
            </div>
          </div>
        </section>

        <div className="space-y-4 pt-4">
          <button className="w-full bg-gradient-to-br from-[#2a14b4] to-[#4338ca] text-white font-bold text-lg py-5 rounded-[3rem] shadow-[0_20px_40px_rgba(42,20,180,0.2)] hover:opacity-90 transition-opacity">
            Update Knowledge Profile
          </button>
          <button className="w-full text-[#131b2e] font-bold text-lg py-5 rounded-[3rem] hover:bg-[#f2f3ff] transition-colors">
            Discard Changes
          </button>
        </div>
      </main>
    </div>
  );
}
