
import React, { useState } from 'react';
import { BookOpen, Mail, Lock, User, ShieldCheck, Briefcase, Users, Heart, ArrowRight, AlertCircle } from 'lucide-react';
import { UserRole, User as UserType } from '../types';

interface AuthProps {
  onLogin: (user: UserType) => void;
}

const Auth: React.FC<AuthProps> = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState<UserRole>('admin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [shake, setShake] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setShake(false);

    // Sécurité stricte : Seul 'admin' est autorisé en mode démo
    if (isLogin && password !== 'admin') {
      setShake(true);
      setError("Accès refusé. Veuillez utiliser le code 'admin'.");
      return;
    }

    if (!isLogin && password.length < 5) {
      setShake(true);
      setError("Le mot de passe doit contenir au moins 5 caractères.");
      return;
    }

    setIsLoading(true);

    // Simulation de délai réseau
    setTimeout(() => {
      const mockUser: UserType = {
        id: Math.random().toString(36).substr(2, 9),
        name: name || (role === 'admin' ? 'Administrateur' : role.charAt(0).toUpperCase() + role.slice(1)),
        email: email || 'demo@edupay.pro',
        role: role,
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name || role}`
      };
      
      onLogin(mockUser);
      setIsLoading(false);
    }, 800);
  };

  const roles: { id: UserRole; label: string; icon: React.ReactNode; desc: string }[] = [
    { id: 'admin', label: 'Admin', icon: <ShieldCheck className="w-5 h-5" />, desc: 'Gestion totale' },
    { id: 'accountant', label: 'Comptable', icon: <Briefcase className="w-5 h-5" />, desc: 'Finances' },
    { id: 'teacher', label: 'Enseignant', icon: <Users className="w-5 h-5" />, desc: 'Suivi élèves' },
    { id: 'parent', label: 'Parent', icon: <Heart className="w-5 h-5" />, desc: 'Mes enfants' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row overflow-hidden">
      {/* Panneau Branding */}
      <div className="hidden md:flex md:w-1/2 bg-blue-600 p-12 flex-col justify-between text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full -mr-48 -mt-48 blur-3xl animate-pulse"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-400/20 rounded-full -ml-48 -mb-48 blur-3xl"></div>
        
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-8">
            <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-md">
              <BookOpen className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-black tracking-tighter italic">EduPay Pro</h1>
          </div>
          <h2 className="text-5xl font-black leading-tight mb-6 tracking-tighter">Votre école méritait mieux.</h2>
          <p className="text-xl text-blue-100 max-w-md font-medium">Automatisez le recouvrement des frais scolaires avec notre assistant IA intelligent.</p>
        </div>

        <div className="relative z-10 flex items-center gap-4 text-[10px] font-black text-blue-200 uppercase tracking-widest">
          <span>IA Gemini Intégrée</span>
          <span className="w-1.5 h-1.5 bg-blue-400 rounded-full"></span>
          <span>Sécurité Militaire</span>
        </div>
      </div>

      {/* Panneau Auth */}
      <div className="flex-1 flex items-center justify-center p-6 md:p-12 bg-white">
        <div className={`w-full max-w-md space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 ${shake ? 'animate-shake' : ''}`}>
          <div className="text-center md:text-left">
            <h3 className="text-4xl font-black text-slate-900 tracking-tighter">{isLogin ? 'Connexion' : 'Bienvenue'}</h3>
            <p className="text-slate-500 mt-2 font-medium">Connectez-vous pour piloter votre établissement.</p>
          </div>

          <div className="flex p-1.5 bg-slate-100 rounded-2xl">
            <button 
              onClick={() => { setIsLogin(true); setError(null); setShake(false); }}
              className={`flex-1 py-2.5 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${isLogin ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
            >
              Se connecter
            </button>
            <button 
              onClick={() => { setIsLogin(false); setError(null); setShake(false); }}
              className={`flex-1 py-2.5 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${!isLogin ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
            >
              S'inscrire
            </button>
          </div>

          {error && (
            <div className="bg-rose-50 border border-rose-100 p-4 rounded-2xl flex items-center gap-3 text-rose-600 animate-in slide-in-from-top-2">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <p className="text-xs font-black uppercase tracking-tight">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {!isLogin && (
              <div className="space-y-2">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Nom Complet</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input 
                    type="text" required 
                    className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all font-bold"
                    placeholder="Jean Dupont"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
              </div>
            )}

            <div className="space-y-2">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Email</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input 
                  type="email" required 
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all font-bold"
                  placeholder="admin@school.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center px-1">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Mot de passe</label>
                {isLogin && <span className="text-[10px] font-black text-blue-500 uppercase italic">Code : admin</span>}
              </div>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input 
                  type="password" required 
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all font-bold"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-4">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Choisir un rôle</label>
              <div className="grid grid-cols-2 gap-3">
                {roles.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setRole(r.id)}
                    className={`flex flex-col items-start p-4 rounded-2xl border-2 transition-all text-left ${
                      role === r.id 
                        ? 'border-blue-600 bg-blue-50 text-blue-700 shadow-lg shadow-blue-50' 
                        : 'border-slate-100 hover:border-slate-200 bg-slate-50'
                    }`}
                  >
                    <div className={`${role === r.id ? 'text-blue-600' : 'text-slate-300'} mb-2`}>
                      {r.icon}
                    </div>
                    <span className="text-sm font-black block">{r.label}</span>
                    <span className="text-[9px] text-slate-400 uppercase font-bold tracking-tighter">{r.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            <button 
              type="submit"
              disabled={isLoading}
              className="w-full bg-blue-600 text-white py-5 rounded-2xl font-black text-sm uppercase tracking-[0.2em] shadow-2xl shadow-blue-100 hover:bg-blue-700 transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-3"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  {isLogin ? 'Se connecter' : 'Valider'}
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Auth;
