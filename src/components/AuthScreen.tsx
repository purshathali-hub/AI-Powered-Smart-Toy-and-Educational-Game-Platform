import React, { useState } from 'react';
import { ArrowRight, Eye, EyeOff, KeyRound, LogIn, Mail, Sparkles, UserPlus } from 'lucide-react';
import { AuthUser, loginUser, registerUser } from '../utils/auth';

interface AuthScreenProps {
  onAuthenticated: (user: AuthUser, destination?: 'learner' | 'parent') => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onAuthenticated }) => {
  const [mode, setMode] = useState<'login' | 'register' | 'parent-login'>('login');
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [age, setAge] = useState('7');
  const [learningFocus, setLearningFocus] = useState('');
  const [error, setError] = useState('');

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }

    if (mode === 'register') {
      if (!name.trim()) {
        setError('Please enter the learner name.');
        return;
      }
      if (password.length < 6) {
        setError('Password must contain at least 6 characters.');
        return;
      }
      const numericAge = Number(age);
      if (!numericAge || numericAge < 3 || numericAge > 18) {
        setError('Please enter an age between 3 and 18.');
        return;
      }

      const result = registerUser({
        name,
        email,
        password,
        age: numericAge,
        learningFocus
      });
      if (result.error) setError(result.error);
      else if (result.user) onAuthenticated(result.user);
      return;
    }

    const result = loginUser(email, password);
    if (result.error) setError(result.error);
    else if (result.user) onAuthenticated(result.user, mode === 'parent-login' ? 'parent' : 'learner');
  };

  return (
    <div className="min-h-screen bg-[#F0F4FF] flex items-center justify-center p-4 text-indigo-950">
      <div className="w-full max-w-5xl grid lg:grid-cols-2 bg-white rounded-3xl border-2 border-indigo-950 shadow-[8px_8px_0px_0px_#1e1b4b] overflow-hidden">
        <section className="bg-indigo-950 text-white p-7 sm:p-10 flex flex-col justify-between min-h-[560px]">
          <div>
            <div className="inline-flex items-center gap-2 bg-amber-300 text-indigo-950 px-3 py-1.5 rounded-full border-2 border-white font-black text-xs">
              <Sparkles className="w-4 h-4" /> AI LEARNING PLATFORM
            </div>
            <h1 className="text-4xl sm:text-5xl font-black mt-8 leading-tight">CURIOSITY<br />KINGDOM</h1>
            <p className="mt-4 text-indigo-200 font-bold leading-relaxed max-w-md">
              A personalized educational adventure where learning activities, games and progress work together.
            </p>
          </div>

          <div className="mt-10 space-y-3">
            {['Personal learner profile', 'Learning progress tracking', 'Games, quizzes and AI support'].map((item, index) => (
              <div key={item} className="flex items-center gap-3 bg-white/10 rounded-xl p-3 border border-indigo-700">
                <span className="w-7 h-7 rounded-lg bg-amber-300 text-indigo-950 flex items-center justify-center font-black">{index + 1}</span>
                <span className="font-bold text-sm">{item}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="p-6 sm:p-10 flex items-center">
          <div className="w-full max-w-md mx-auto">
            <div className="flex gap-2 p-1 bg-indigo-50 rounded-xl border-2 border-indigo-100 mb-7">
              <button onClick={() => { setMode('login'); setError(''); }} className={`flex-1 py-2.5 rounded-lg font-black text-sm ${mode === 'login' ? 'bg-indigo-600 text-white' : 'text-indigo-700'}`}>
                <LogIn className="inline w-4 h-4 mr-1.5" /> Login
              </button>
              <button onClick={() => { setMode('register'); setError(''); }} className={`flex-1 py-2.5 rounded-lg font-black text-sm ${mode === 'register' ? 'bg-indigo-600 text-white' : 'text-indigo-700'}`}>
                <UserPlus className="inline w-4 h-4 mr-1.5" /> Register
              </button>
              <button onClick={() => { setMode('parent-login'); setError(''); }} className={`flex-1 py-2.5 rounded-lg font-black text-xs sm:text-sm ${mode === 'parent-login' ? 'bg-amber-400 text-indigo-950' : 'text-indigo-700'}`}>
                Parent Login
              </button>
            </div>

            <h2 className="text-2xl font-black">{mode === 'register' ? 'Create your Explorer account' : mode === 'parent-login' ? 'Parent Portal Login' : 'Welcome back, Explorer!'}</h2>
            <p className="text-sm text-indigo-600 font-semibold mt-1 mb-6">
              {mode === 'register' ? 'Your account will keep your learner profile and progress together.' : mode === 'parent-login' ? 'Use the same email and password registered for this learner profile.' : 'Sign in to continue your learning journey.'}
            </p>

            <form onSubmit={submit} className="space-y-4">
              {mode === 'register' && (
                <>
                  <label className="block">
                    <span className="text-xs font-black uppercase tracking-wide">Learner Name</span>
                    <input value={name} onChange={e => setName(e.target.value)} placeholder="Enter name" className="mt-1 w-full px-4 py-3 rounded-xl border-2 border-indigo-200 focus:border-indigo-600 outline-none font-semibold" />
                  </label>

                  <div className="grid grid-cols-2 gap-3">
                    <label className="block">
                      <span className="text-xs font-black uppercase tracking-wide">Age</span>
                      <input type="number" min="3" max="18" value={age} onChange={e => setAge(e.target.value)} className="mt-1 w-full px-4 py-3 rounded-xl border-2 border-indigo-200 focus:border-indigo-600 outline-none font-semibold" />
                    </label>
                    <label className="block">
                      <span className="text-xs font-black uppercase tracking-wide">Interest</span>
                      <input value={learningFocus} onChange={e => setLearningFocus(e.target.value)} placeholder="Math, coding..." className="mt-1 w-full px-4 py-3 rounded-xl border-2 border-indigo-200 focus:border-indigo-600 outline-none font-semibold" />
                    </label>
                  </div>
                </>
              )}

              <label className="block">
                <span className="text-xs font-black uppercase tracking-wide">Email</span>
                <div className="relative">
                  <Mail className="absolute left-3 top-3.5 w-5 h-5 text-indigo-400" />
                  <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" className="mt-1 w-full pl-11 pr-4 py-3 rounded-xl border-2 border-indigo-200 focus:border-indigo-600 outline-none font-semibold" />
                </div>
              </label>

              <label className="block">
                <span className="text-xs font-black uppercase tracking-wide">Password</span>
                <div className="relative">
                  <KeyRound className="absolute left-3 top-3.5 w-5 h-5 text-indigo-400" />
                  <input type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="Minimum 6 characters" className="mt-1 w-full pl-11 pr-11 py-3 rounded-xl border-2 border-indigo-200 focus:border-indigo-600 outline-none font-semibold" />
                  <button type="button" onClick={() => setShowPassword(v => !v)} className="absolute right-3 top-3.5 text-indigo-500">
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </label>

              {error && <div className="bg-rose-50 text-rose-700 border-2 border-rose-200 rounded-xl p-3 text-sm font-bold">{error}</div>}

              <button type="submit" className="w-full py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white border-2 border-indigo-950 shadow-[3px_3px_0px_0px_#1e1b4b] font-black flex items-center justify-center gap-2 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none">
                {mode === 'register' ? 'Create Explorer Account' : mode === 'parent-login' ? 'Open Parent Dashboard' : 'Enter Curiosity Kingdom'}
                <ArrowRight className="w-5 h-5" />
              </button>
            </form>

            <p className="text-[11px] text-slate-500 font-semibold mt-5">
              Prototype authentication: accounts are stored in this browser for demonstration. Parent Login uses the same registered credentials and opens the parent dashboard; production deployment requires server-side roles and hashed passwords.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
};
