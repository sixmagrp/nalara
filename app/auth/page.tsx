"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "@/lib/LanguageContext";
import { 
  Mail, 
  Lock, 
  User as UserIcon, 
  Phone, 
  ChevronLeft, 
  Loader2, 
  CheckCircle2, 
  AlertCircle,
  ArrowRight
} from "lucide-react";

type AuthMode = "login" | "register" | "forgot-password" | "phone" | "otp";

export default function AuthPage() {
  const { 
    signInWithGoogle, 
    signInWithEmail, 
    signUpWithEmail, 
    resetPassword, 
    setupPhoneAuth 
  } = useAuth();
  const { t } = useLanguage();
  const router = useRouter();
  
  const [mode, setMode] = useState<AuthMode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [otp, setOtp] = useState("");
  const [confirmationResult, setConfirmationResult] = useState<any>(null);
  
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const changeMode = (newMode: AuthMode) => {
    setMode(newMode);
    setError("");
    setSuccess("");
  };

  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      router.push("/practice");
    }
  }, [user, router]);

  const handleGoogleSignIn = () => {
    // Popup blocking fix: call signInWithGoogle synchronously in the event handler
    // before React processes state transitions and invalidates the user gesture.
    signInWithGoogle()
      .then(() => {
        router.push("/practice");
      })
      .catch((err: any) => {
        setError(err?.message ? `Google Sign-In failed: ${err.message}` : "Failed to sign in with Google.");
        setLoading(false);
      });
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setError("");
      setLoading(true);
      await signInWithEmail(email, password);
      router.push("/practice");
    } catch (err: any) {
      setError(err?.message ? `Invalid email or password. (${err.code})` : "Invalid email or password.");
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setError("");
      setLoading(true);
      await signUpWithEmail(email, password, name);
      router.push("/practice");
    } catch (err: any) {
      setError("Registration failed. Email might already be in use.");
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setError("");
      setLoading(true);
      await resetPassword(email);
      setSuccess("Reset link sent to your email!");
      setLoading(false);
    } catch (err: any) {
      setError("User not found or email invalid.");
      setLoading(false);
    }
  };

  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setError("");
      setLoading(true);
      const result = await setupPhoneAuth(phoneNumber, "recaptcha-container");
      setConfirmationResult(result);
      setMode("otp");
      setLoading(false);
    } catch (err: any) {
      setError("Invalid phone number or reCAPTCHA failed.");
      setLoading(false);
    }
  };

  const handleOtpVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setError("");
      setLoading(true);
      await confirmationResult.confirm(otp);
      router.push("/practice");
    } catch (err: any) {
      setError("Invalid OTP code.");
      setLoading(false);
    }
  };

  const formVariants = {
    initial: { opacity: 0, x: 20 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -20 },
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-[#faf8ff] font-sans">
      <div id="recaptcha-container"></div>
      
      <div className="mb-8 text-center">
        <Link href="/">
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl font-black tracking-tighter text-indigo-600 uppercase mb-2"
          >
            NALARA
          </motion.h1>
        </Link>
        <p className="text-slate-500 font-medium tracking-tight">
          The Intellectual Sanctuary
        </p>
      </div>

      <Card className="w-full max-w-md p-6 sm:p-8 shadow-2xl shadow-indigo-100/50 border-slate-100 overflow-hidden">
        <AnimatePresence mode="wait">
          {mode === "login" && (
            <motion.div 
              key="login"
              variants={formVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="space-y-6"
            >
              <div className="text-center mb-2">
                <h2 className="text-2xl font-bold text-slate-900">{t('auth.welcomeBack')}</h2>
                <p className="text-sm text-slate-500 mt-1">{t('auth.signInToContinue')}</p>
              </div>

              <form onSubmit={handleEmailLogin} className="space-y-4">
                <div className="space-y-2">
                  <div className="relative group">
                    <Mail className="absolute left-3 top-3 w-5 h-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                    <input
                      type="email"
                      placeholder="Email Address"
                      required
                      className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                  <div className="relative group">
                    <Lock className="absolute left-3 top-3 w-5 h-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                    <input
                      type="password"
                      placeholder={t('auth.password')}
                      required
                      className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>
                  <button 
                    type="button"
                    onClick={() => changeMode("forgot-password")}
                    className="text-xs font-bold text-indigo-600 hover:text-indigo-700 ml-1"
                  >
                    {t('auth.forgotPassword')}
                  </button>
                </div>

                {error && <div className="flex items-center gap-2 p-3 bg-red-50 text-red-600 text-xs font-bold rounded-lg border border-red-100 animate-shake"><AlertCircle className="w-4 h-4" /> {error}</div>}

                <Button type="submit" disabled={loading} className="w-full py-6 rounded-xl text-md font-bold shadow-lg shadow-indigo-200">
                  {loading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : t('auth.signIn')}
                </Button>
              </form>

              <div className="relative">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-100"></div></div>
                <div className="relative flex justify-center text-xs uppercase"><span className="bg-white px-3 text-slate-400 font-bold tracking-widest">{t('auth.continueWith')}</span></div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Button variant="secondary" onClick={handleGoogleSignIn} disabled={loading} className="py-6 rounded-xl border-slate-200 font-bold text-slate-700 bg-white hover:bg-slate-50">
                   <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"></path><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"></path><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"></path><path d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"></path></svg>
                   Google
                </Button>
                <Button variant="secondary" onClick={() => changeMode("phone")} disabled={loading} className="py-6 rounded-xl border-slate-200 font-bold text-slate-700 bg-white hover:bg-slate-50">
                   <Phone className="w-5 h-5 mr-2 text-indigo-600" />
                   {t('auth.phoneLogin').split(' ')[0]}
                </Button>
              </div>

                {t('auth.noAccount')}{" "}
                <button onClick={() => changeMode("register")} className="text-indigo-600 font-bold hover:underline">{t('auth.registerNow')}</button>
            </motion.div>
          )}

          {mode === "register" && (
            <motion.div 
              key="register"
              variants={formVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="space-y-6"
            >
              <div className="flex items-center gap-2 mb-2">
                <button onClick={() => changeMode("login")} className="p-2 hover:bg-slate-100 rounded-full transition-colors"><ChevronLeft className="w-5 h-5 text-slate-600" /></button>
                <h2 className="text-2xl font-bold text-slate-900">{t('auth.createAccount')}</h2>
              </div>

              <form onSubmit={handleRegister} className="space-y-4">
                <div className="space-y-2">
                  <div className="relative group">
                    <UserIcon className="absolute left-3 top-3 w-5 h-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                    <input
                      type="text"
                      placeholder={t('auth.fullName')}
                      required
                      className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>
                  <div className="relative group">
                    <Mail className="absolute left-3 top-3 w-5 h-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                    <input
                      type="email"
                      placeholder="Email Address"
                      required
                      className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                  <div className="relative group">
                    <Lock className="absolute left-3 top-3 w-5 h-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                    <input
                      type="password"
                      placeholder={t('auth.createPassword')}
                      required
                      minLength={6}
                      className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>
                </div>

                {error && <div className="flex items-center gap-2 p-3 bg-red-50 text-red-600 text-xs font-bold rounded-lg border border-red-100"><AlertCircle className="w-4 h-4" /> {error}</div>}

                <Button type="submit" disabled={loading} className="w-full py-6 rounded-xl text-md font-bold shadow-lg shadow-indigo-200">
                  {loading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : t('auth.startJourney')}
                </Button>
              </form>
            </motion.div>
          )}

          {mode === "forgot-password" && (
            <motion.div 
              key="forgot"
              variants={formVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="space-y-6"
            >
              <div className="flex items-center gap-2 mb-2">
                <button onClick={() => changeMode("login")} className="p-2 hover:bg-slate-100 rounded-full transition-colors"><ChevronLeft className="w-5 h-5 text-slate-600" /></button>
                <h2 className="text-2xl font-bold text-slate-900">{t('auth.resetPassword')}</h2>
              </div>

              <p className="text-sm text-slate-500">{t('auth.enterEmailReset')}</p>

              <form onSubmit={handleResetPassword} className="space-y-4">
                <div className="relative group">
                  <Mail className="absolute left-3 top-3 w-5 h-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                  <input
                    type="email"
                    placeholder="Email Address"
                    required
                    className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>

                {error && <div className="flex items-center gap-2 p-3 bg-red-50 text-red-600 text-xs font-bold rounded-lg border border-red-100"><AlertCircle className="w-4 h-4" /> {error}</div>}
                
                {success ? (
                  <div className="flex items-center gap-2 p-4 bg-green-50 text-green-700 text-sm font-bold rounded-xl border border-green-100">
                    <CheckCircle2 className="w-5 h-5" /> {t('auth.resetLinkSent')}
                  </div>
                ) : (
                  <Button type="submit" disabled={loading} className="w-full py-6 rounded-xl text-md font-bold shadow-lg shadow-indigo-200">
                    {loading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : t('auth.sendResetLink')}
                  </Button>
                )}
              </form>
            </motion.div>
          )}

          {mode === "phone" && (
            <motion.div 
              key="phone"
              variants={formVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="space-y-6"
            >
              <div className="flex items-center gap-2 mb-2">
                <button onClick={() => changeMode("login")} className="p-2 hover:bg-slate-100 rounded-full transition-colors"><ChevronLeft className="w-5 h-5 text-slate-600" /></button>
                <h2 className="text-2xl font-bold text-slate-900">{t('auth.phoneLogin')}</h2>
              </div>

              <p className="text-sm text-slate-500">{t('auth.phoneIntro')}</p>

              <form onSubmit={handlePhoneSubmit} className="space-y-4">
                <div className="relative group">
                  <Phone className="absolute left-3 top-3 w-5 h-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                  <input
                    type="tel"
                    placeholder="+62 812-3456-7890"
                    required
                    className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                  />
                </div>

                {error && <div className="flex items-center gap-2 p-3 bg-red-50 text-red-600 text-xs font-bold rounded-lg border border-red-100"><AlertCircle className="w-4 h-4" /> {error}</div>}

                <Button type="submit" disabled={loading} className="w-full py-6 rounded-xl text-md font-bold shadow-lg shadow-indigo-200">
                  {loading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : t('auth.sendOtp')}
                </Button>
              </form>
            </motion.div>
          )}

          {mode === "otp" && (
            <motion.div 
              key="otp"
              variants={formVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="space-y-6"
            >
              <div className="flex items-center gap-2 mb-2">
                <button onClick={() => changeMode("phone")} className="p-2 hover:bg-slate-100 rounded-full transition-colors"><ChevronLeft className="w-5 h-5 text-slate-600" /></button>
                <h2 className="text-2xl font-bold text-slate-900">{t('auth.verifyOtp')}</h2>
              </div>

              <p className="text-sm text-slate-500 text-center">{t('auth.enterOtpSent')} <span className="font-bold text-slate-900">{phoneNumber}</span></p>

              <form onSubmit={handleOtpVerify} className="space-y-4">
                <div className="flex justify-center">
                  <input
                    type="text"
                    maxLength={6}
                    placeholder="000 000"
                    required
                    className="w-48 text-center text-3xl tracking-[0.5em] py-4 bg-slate-50 border-2 border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-black"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  />
                </div>

                {error && <div className="flex items-center gap-2 p-3 bg-red-50 text-red-600 text-xs font-bold rounded-lg border border-red-100"><AlertCircle className="w-4 h-4" /> {error}</div>}

                <Button type="submit" disabled={loading} className="w-full py-6 rounded-xl text-md font-bold shadow-lg shadow-indigo-200 group">
                  {loading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : (
                    <span className="flex items-center justify-center gap-2">{t('auth.verifyAndContinue')} <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" /></span>
                  )}
                </Button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>
      
      <motion.p 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mt-8 text-xs text-slate-400 text-center max-w-xs"
      >
        {t('auth.termsAndPrivacy')}. Securely managed by Firebase.
      </motion.p>
    </div>
  );
}
