import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { 
  ArrowLeft, 
  MoreVertical, 
  Pencil, 
  User, 
  ChevronRight, 
  Settings, 
  Flame, 
  Award, 
  Bell, 
  LogOut,
  SlidersHorizontal
} from 'lucide-react';

export default function ProfilePage() {
  return (
    <div className="min-h-screen bg-[#faf8ff] pb-12 font-sans">
      {/* Header */}
      <header className="sticky top-0 bg-[#faf8ff]/90 backdrop-blur-md z-50 px-6 py-4 flex items-center justify-between">
        <Link href="/dashboard" className="p-2 -ml-2 text-indigo-600 hover:bg-indigo-50 rounded-full active:scale-90 transition-all duration-300 group">
          <ArrowLeft className="w-6 h-6 group-hover:-translate-x-1 transition-transform duration-300" />
        </Link>
        <h1 className="text-xl font-bold text-slate-900">Profile</h1>
        <button className="p-2 -mr-2 text-indigo-600 hover:bg-indigo-50 rounded-full active:scale-90 transition-all duration-300 group">
          <MoreVertical className="w-6 h-6 group-hover:rotate-90 transition-transform duration-300" />
        </button>
      </header>

      <main className="px-6 max-w-md mx-auto space-y-6 mt-2">
        {/* Profile Card */}
        <div className="bg-gradient-to-b from-indigo-100/60 to-white rounded-[2.5rem] p-8 flex flex-col items-center text-center shadow-[0_8px_30px_rgb(0,0,0,0.02)] border border-white">
          <div className="relative mb-4">
            <div className="w-24 h-24 rounded-full bg-slate-900 overflow-hidden border-4 border-white shadow-md">
              <img 
                src="https://api.dicebear.com/7.x/avataaars/svg?seed=Alex&backgroundColor=1e293b" 
                alt="Profile" 
                className="w-full h-full object-cover opacity-80"
              />
            </div>
            <Link href="/profile/edit" className="absolute bottom-0 right-0 w-10 h-10 bg-indigo-600 text-white rounded-full flex items-center justify-center border-4 border-white shadow-md hover:bg-indigo-700 hover:scale-110 active:scale-95 transition-all duration-300 group">
              <Pencil className="w-4 h-4 group-hover:rotate-12 transition-transform duration-300" />
            </Link>
          </div>
          
          <h2 className="text-3xl font-black text-slate-900 mb-1">Alex</h2>
          <p className="text-slate-600 text-sm mb-4">alex@example.com</p>
          
          <div className="flex flex-col gap-2 w-full max-w-[200px]">
            <span className="bg-indigo-600 text-white text-xs font-bold px-4 py-2 rounded-full uppercase tracking-wider">
              Level 12 Scholar
            </span>
            <span className="bg-indigo-100 text-indigo-800 text-xs font-bold px-4 py-2 rounded-full uppercase tracking-wider">
              Advanced Mathematics
            </span>
          </div>
        </div>

        {/* Account Section */}
        <Card className="p-6 rounded-[2rem] border-none shadow-[0_8px_30px_rgb(0,0,0,0.03)]">
          <h3 className="text-indigo-700 font-bold flex items-center gap-2 mb-6 text-lg">
            <User className="w-5 h-5" /> Account
          </h3>
          <div className="space-y-2">
            <Link href="/profile/edit" className="flex items-center justify-between group cursor-pointer p-4 -mx-4 rounded-2xl hover:bg-indigo-50/50 active:scale-[0.98] transition-all duration-300">
              <div>
                <p className="text-[10px] font-bold text-slate-900 uppercase tracking-widest mb-1">Email</p>
                <p className="text-slate-700 font-medium group-hover:text-indigo-900 transition-colors">alex@example.com</p>
              </div>
              <div className="w-8 h-8 rounded-full bg-transparent group-hover:bg-white flex items-center justify-center transition-all duration-300 group-hover:shadow-sm">
                <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-indigo-600 group-hover:translate-x-0.5 transition-all duration-300" />
              </div>
            </Link>
            <Link href="/profile/edit" className="flex items-center justify-between group cursor-pointer p-4 -mx-4 rounded-2xl hover:bg-indigo-50/50 active:scale-[0.98] transition-all duration-300">
              <div>
                <p className="text-[10px] font-bold text-slate-900 uppercase tracking-widest mb-1">Password</p>
                <p className="text-slate-700 font-black tracking-widest mt-1 group-hover:text-indigo-900 transition-colors">••••••••••••</p>
              </div>
              <div className="w-8 h-8 rounded-full bg-transparent group-hover:bg-white flex items-center justify-center transition-all duration-300 group-hover:shadow-sm">
                <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-indigo-600 group-hover:translate-x-0.5 transition-all duration-300" />
              </div>
            </Link>
            <Link href="/profile/edit" className="flex items-center justify-between group cursor-pointer p-4 -mx-4 rounded-2xl hover:bg-indigo-50/50 active:scale-[0.98] transition-all duration-300">
              <div>
                <p className="text-[10px] font-bold text-slate-900 uppercase tracking-widest mb-1">Subscription</p>
                <p className="text-indigo-700 font-bold group-hover:text-indigo-900 transition-colors">Nalara Pro Scholar</p>
              </div>
              <div className="w-8 h-8 rounded-full bg-transparent group-hover:bg-white flex items-center justify-center transition-all duration-300 group-hover:shadow-sm">
                <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-indigo-600 group-hover:translate-x-0.5 transition-all duration-300" />
              </div>
            </Link>
          </div>
        </Card>

        {/* Learning Preferences Section */}
        <Card className="p-6 rounded-[2rem] border-none shadow-[0_8px_30px_rgb(0,0,0,0.03)]">
          <h3 className="text-indigo-700 font-bold flex items-center gap-2 mb-6 text-lg">
            <Settings className="w-5 h-5" /> Learning Preferences
          </h3>
          <div className="space-y-2">
            <Link href="/profile/edit" className="flex items-center justify-between group cursor-pointer p-4 -mx-4 rounded-2xl hover:bg-indigo-50/50 active:scale-[0.98] transition-all duration-300">
              <div>
                <p className="font-bold text-slate-900 group-hover:text-indigo-900 transition-colors">Think Mode</p>
                <p className="text-xs text-slate-500 mt-0.5">Prioritizes proof-based logic</p>
              </div>
              {/* Toggle Switch */}
              <div className="w-12 h-6 bg-indigo-600 rounded-full relative cursor-pointer group-hover:shadow-md group-hover:bg-indigo-500 transition-all duration-300">
                <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full shadow-sm"></div>
              </div>
            </Link>
            <Link href="/profile/edit" className="flex items-center justify-between group cursor-pointer p-4 -mx-4 rounded-2xl hover:bg-indigo-50/50 active:scale-[0.98] transition-all duration-300">
              <div>
                <p className="font-bold text-slate-900 group-hover:text-indigo-900 transition-colors">Difficulty Default</p>
                <p className="text-xs text-slate-500 mt-0.5">Advanced / Calculus II</p>
              </div>
              <div className="w-8 h-8 rounded-full bg-transparent group-hover:bg-white flex items-center justify-center transition-all duration-300 group-hover:shadow-sm">
                <SlidersHorizontal className="w-5 h-5 text-slate-300 group-hover:text-indigo-600 group-hover:rotate-12 transition-all duration-300" />
              </div>
            </Link>
          </div>
        </Card>

        {/* Rewards Section */}
        <Card className="p-6 rounded-[2rem] border-none shadow-[0_8px_30px_rgb(0,0,0,0.03)]">
          <h3 className="text-indigo-700 font-bold flex items-center gap-2 mb-6 text-lg">
            <Award className="w-5 h-5" /> Rewards
          </h3>
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-slate-50 rounded-2xl p-4 flex flex-col items-center justify-center text-center">
              <Flame className="w-6 h-6 text-orange-700 fill-orange-700 mb-2" />
              <span className="text-2xl font-black text-slate-900">42</span>
              <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mt-1">Day Streak</span>
            </div>
            <div className="bg-slate-50 rounded-2xl p-4 flex flex-col items-center justify-center text-center">
              <Award className="w-6 h-6 text-indigo-700 fill-indigo-700 mb-2" />
              <span className="text-2xl font-black text-slate-900">18</span>
              <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mt-1">Badges</span>
            </div>
          </div>
          <Link href="/profile/edit" className="w-full block text-center text-sm font-bold text-indigo-700 bg-indigo-50/50 hover:bg-indigo-100/80 py-3.5 rounded-xl active:scale-[0.98] hover:shadow-sm transition-all duration-300">
            View Achievement Gallery
          </Link>
        </Card>

        {/* Notifications Section */}
        <Card className="p-6 rounded-[2rem] border-none shadow-[0_8px_30px_rgb(0,0,0,0.03)]">
          <h3 className="text-indigo-700 font-bold flex items-center gap-2 mb-6 text-lg">
            <Bell className="w-5 h-5 fill-indigo-700" /> Notifications
          </h3>
          <div className="space-y-6 mb-6">
            <div className="flex gap-3 relative">
              <div className="w-2 h-2 bg-indigo-600 rounded-full mt-1.5 shrink-0"></div>
              <div className="flex-1">
                <div className="flex justify-between items-start mb-1">
                  <p className="font-bold text-slate-900 text-sm">New Concept Unlocked</p>
                  <span className="text-[10px] text-slate-400">2h ago</span>
                </div>
                <p className="text-xs text-slate-500">Linear Algebra Module 4 is ready.</p>
              </div>
            </div>
            <div className="flex gap-3 relative">
              <div className="w-2 h-2 bg-transparent rounded-full mt-1.5 shrink-0"></div>
              <div className="flex-1">
                <div className="flex justify-between items-start mb-1">
                  <p className="font-bold text-slate-900 text-sm">Weekly Insight Report</p>
                  <span className="text-[10px] text-slate-400">Yesterday</span>
                </div>
                <p className="text-xs text-slate-500">Your logic consistency increased by 14%.</p>
              </div>
            </div>
          </div>
          <Link href="/profile/edit" className="w-full block text-center text-sm font-bold text-slate-700 bg-slate-50 hover:bg-indigo-50 hover:text-indigo-700 py-3.5 rounded-xl active:scale-[0.98] hover:shadow-sm transition-all duration-300">
            Manage Alerts
          </Link>
        </Card>

        {/* Logout Button */}
        <button className="w-full bg-red-50 hover:bg-red-100 text-red-600 hover:text-red-700 rounded-2xl py-4 font-bold flex items-center justify-center gap-2 active:scale-[0.98] hover:shadow-sm hover:-translate-y-0.5 transition-all duration-300 mt-8 group">
          <LogOut className="w-5 h-5 group-hover:-translate-x-1 transition-transform duration-300" />
          Logout from Nalara
        </button>

        {/* Version Footer */}
        <p className="text-center text-[10px] text-slate-400 font-bold tracking-[0.2em] mt-8 uppercase">
          Nalara Axiom V2.4.0
        </p>
      </main>
    </div>
  );
}
