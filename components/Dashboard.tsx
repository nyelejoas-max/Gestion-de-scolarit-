
import React, { useState, useEffect } from 'react';
import { 
  Users, 
  CreditCard, 
  TrendingUp, 
  AlertCircle,
  ArrowUpRight,
  ArrowDownRight,
  Sparkles,
  Lightbulb,
  Target,
  BarChart3,
  Zap,
  ShieldCheck,
  MousePointerClick,
  Filter,
  CheckCircle2,
  ChevronRight
} from 'lucide-react';
import { 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { Student, Payment } from '../types';
import { getFinancialInsights } from '../geminiService';

interface DashboardProps {
  students: Student[];
  payments: Payment[];
}

const Dashboard: React.FC<DashboardProps> = ({ students, payments }) => {
  const [insights, setInsights] = useState<{ summary: string, insights: string[], healthScore: number } | null>(null);
  const [loadingInsights, setLoadingInsights] = useState(false);

  const totalStudents = students.length;
  const billedAmount = payments.reduce((sum, p) => sum + p.amount, 0);
  const totalRevenue = payments.filter(p => p.status === 'paid').reduce((sum, p) => sum + p.amount, 0);
  const totalPending = payments.filter(p => p.status === 'pending').reduce((sum, p) => sum + p.amount, 0);
  const totalOverdue = payments.filter(p => p.status === 'overdue').reduce((sum, p) => sum + p.amount, 0);
  
  const conversionRate = billedAmount > 0 ? (totalRevenue / billedAmount) * 100 : 0;
  const reminderConversion = 74.5; // Taux de reconversion simulé (Reminders -> Paid)

  useEffect(() => {
    const fetchInsights = async () => {
      setLoadingInsights(true);
      const data = await getFinancialInsights({
        revenue: totalRevenue,
        pending: totalPending,
        overdue: totalOverdue,
        studentCount: totalStudents
      });
      setInsights(data);
      setLoadingInsights(false);
    };
    fetchInsights();
  }, [totalRevenue, totalPending, totalOverdue, totalStudents]);

  const chartData = [
    { name: 'Lun', value: 4200, conversion: 62 },
    { name: 'Mar', value: 5800, conversion: 68 },
    { name: 'Mer', value: 4100, conversion: 64 },
    { name: 'Jeu', value: 7200, conversion: 78 },
    { name: 'Ven', value: 6400, conversion: 72 },
    { name: 'Sam', value: 8900, conversion: 85 },
    { name: 'Dim', value: 9500, conversion: 89 },
  ];

  return (
    <div className="p-4 md:p-10 space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-1000">
      {/* Dynamic Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-200 pb-8">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-xl shadow-lg shadow-blue-200">
              <Zap className="w-6 h-6 text-white fill-current" />
            </div>
            <span className="text-sm font-black text-blue-600 uppercase tracking-[0.25em]">Pilotage de Flux</span>
          </div>
          <h2 className="text-5xl font-black text-slate-900 tracking-tight leading-none">Centre de Reconversion</h2>
          <p className="text-slate-500 font-medium text-lg">Optimisez vos flux de trésorerie grâce aux relances intelligentes.</p>
        </div>
        <div className="flex gap-3 bg-white p-2 rounded-2xl shadow-sm border border-slate-100">
          <button className="px-6 py-3 bg-slate-900 text-white text-sm font-black rounded-xl hover:scale-105 transition-transform">Temps Réel</button>
          <button className="px-6 py-3 text-slate-500 text-sm font-black rounded-xl hover:bg-slate-50 transition-all">Archives</button>
        </div>
      </div>

      {/* Main Reconversion Engine Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* The Reconversion Funnel & Gauge */}
        <div className="lg:col-span-2 bg-slate-900 rounded-[3rem] p-10 text-white relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 w-[40rem] h-[40rem] bg-blue-600/20 rounded-full -mr-80 -mt-80 blur-[100px] animate-pulse"></div>
          
          <div className="relative z-10 flex flex-col xl:flex-row gap-12 items-center">
            {/* Left Info */}
            <div className="flex-1 space-y-8">
              <div className="inline-flex items-center gap-3 bg-emerald-500/20 border border-emerald-500/30 px-5 py-2 rounded-full text-emerald-400 text-xs font-black uppercase tracking-widest">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                Performance Optimale
              </div>
              <h3 className="text-6xl font-black leading-tight italic tracking-tighter">+{reminderConversion}% <span className="text-blue-400 block not-italic">de Reconversion</span></h3>
              <p className="text-slate-400 text-lg leading-relaxed font-medium">
                Notre IA a identifié que vos relances <span className="text-white font-bold italic">"J+7"</span> sont les plus performantes ce trimestre.
              </p>
              
              {/* Funnel Visual */}
              <div className="space-y-4 pt-4 max-w-sm">
                <div className="flex items-center justify-between group">
                  <span className="text-xs font-black text-slate-500 uppercase tracking-widest">Impayés</span>
                  <div className="flex-1 mx-4 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div className="w-[100%] h-full bg-slate-600"></div>
                  </div>
                  <span className="text-sm font-black">100%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-blue-400 uppercase tracking-widest">Relancés</span>
                  <div className="flex-1 mx-4 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div className="w-[92%] h-full bg-blue-500"></div>
                  </div>
                  <span className="text-sm font-black">92%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-emerald-400 uppercase tracking-widest">Régularisés</span>
                  <div className="flex-1 mx-4 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div className="w-[74.5%] h-full bg-emerald-500 shadow-[0_0_10px_#10b981]"></div>
                  </div>
                  <span className="text-sm font-black text-emerald-400">74.5%</span>
                </div>
              </div>
            </div>

            {/* Right Gauge with Neon Effects */}
            <div className="relative group">
              <div className="absolute inset-0 bg-blue-500/30 rounded-full blur-[40px] group-hover:bg-blue-500/50 transition-all duration-700"></div>
              <div className="relative w-72 h-72 md:w-80 md:h-80 bg-slate-800 rounded-full border border-slate-700 shadow-2xl p-4 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90">
                  <circle cx="50%" cy="50%" r="45%" stroke="rgba(255,255,255,0.05)" strokeWidth="32" fill="transparent" />
                  <circle 
                    cx="50%" cy="50%" r="45%" 
                    stroke="url(#neonGradient)" strokeWidth="32" fill="transparent" 
                    strokeDasharray="565" 
                    strokeDashoffset={565 - (565 * reminderConversion) / 100} 
                    strokeLinecap="round"
                    className="transition-all duration-[3000ms] ease-out shadow-[0_0_20px_rgba(59,130,246,0.8)]"
                  />
                  <defs>
                    <linearGradient id="neonGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#3b82f6" />
                      <stop offset="100%" stopColor="#10b981" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <div className="text-7xl font-black tracking-tighter leading-none mb-1">{Math.round(reminderConversion)}%</div>
                  <div className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em]">Ratio Conv.</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* AI Insight Sidebar */}
        <div className="space-y-6">
          <div className="bg-white rounded-[3rem] p-10 border border-slate-200 shadow-sm h-full flex flex-col justify-between relative overflow-hidden group">
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-blue-50 rounded-full blur-3xl group-hover:bg-blue-100 transition-all duration-700"></div>
            
            <div className="relative z-10 space-y-8">
              <div className="flex items-center justify-between">
                <div className="bg-slate-900 p-4 rounded-3xl shadow-xl">
                  <Sparkles className="w-8 h-8 text-blue-400" />
                </div>
                <div className="flex -space-x-3">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="w-10 h-10 rounded-full border-2 border-white bg-slate-200"></div>
                  ))}
                  <div className="w-10 h-10 rounded-full border-2 border-white bg-blue-600 flex items-center justify-center text-[10px] font-black text-white">+12</div>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="text-3xl font-black text-slate-900 tracking-tight italic">Analyse Prédictive</h4>
                <p className="text-slate-500 text-lg font-medium leading-relaxed">
                  "L'envoi automatique d'un <span className="text-blue-600 font-bold">rappel J-3</span> augmenterait votre recouvrement de <span className="text-emerald-600 font-bold">12.4%</span> dès le mois prochain."
                </p>
              </div>

              <div className="bg-blue-50 p-6 rounded-[2rem] border border-blue-100/50">
                <div className="flex items-center gap-3 mb-3">
                  <ShieldCheck className="w-5 h-5 text-blue-600" />
                  <span className="text-xs font-black text-blue-900 uppercase tracking-widest">Confiance IA</span>
                </div>
                <div className="w-full h-2 bg-blue-200 rounded-full overflow-hidden">
                  <div className="w-[98%] h-full bg-blue-600"></div>
                </div>
                <p className="text-[10px] text-blue-600 font-bold mt-2 uppercase text-right">98% de Certitude</p>
              </div>
            </div>

            <button className="relative z-10 w-full mt-10 py-6 bg-blue-600 text-white rounded-[1.5rem] font-black text-sm uppercase tracking-[0.2em] shadow-2xl shadow-blue-300 hover:bg-blue-700 hover:-translate-y-1 transition-all active:scale-95 flex items-center justify-center gap-3">
              Activer l'Optimisation
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Advanced Metrics Area */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        {/* Trend Analysis */}
        <div className="xl:col-span-8 bg-white p-10 rounded-[3rem] border border-slate-200 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
            <div className="space-y-1">
              <h3 className="text-3xl font-black text-slate-900 tracking-tight uppercase text-xs tracking-[0.2em]">Flux de Trésorerie & Reconversion</h3>
              <p className="text-slate-500 font-medium italic">Analyse comparative des revenus sur 7 jours</p>
            </div>
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-blue-600 rounded-lg"></div>
                <span className="text-xs font-black text-slate-400 uppercase">Volume</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-emerald-500 rounded-lg shadow-[0_0_10px_#10b981]"></div>
                <span className="text-xs font-black text-slate-400 uppercase">Conversion</span>
              </div>
            </div>
          </div>

          <div className="h-96 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.25}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorConv" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.25}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: '#94a3b8', fontSize: 14, fontWeight: 900}} 
                  dy={20}
                />
                <YAxis hide />
                <Tooltip 
                  contentStyle={{borderRadius: '32px', border: 'none', boxShadow: '0 40px 50px -10px rgba(0,0,0,0.15)', padding: '24px', background: 'white'}}
                  itemStyle={{fontWeight: '900', fontSize: '16px', textTransform: 'uppercase'}}
                  labelStyle={{fontWeight: '900', marginBottom: '12px', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.2em', fontSize: '10px'}}
                />
                <Area 
                  type="monotone" 
                  dataKey="value" 
                  stroke="#3b82f6" 
                  strokeWidth={6} 
                  fillOpacity={1} 
                  fill="url(#colorValue)" 
                  animationDuration={2500}
                />
                <Area 
                  type="monotone" 
                  dataKey="conversion" 
                  stroke="#10b981" 
                  strokeWidth={6} 
                  fillOpacity={1} 
                  fill="url(#colorConv)" 
                  animationDuration={3000}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Success Stories / Quick Stats */}
        <div className="xl:col-span-4 space-y-6">
          <StatCardSmall 
            icon={<CheckCircle2 className="w-6 h-6 text-emerald-500" />}
            label="Succès d'Envoi"
            value="99.9%"
            desc="Délivrabilité SMS/Email"
          />
          <StatCardSmall 
            icon={<MousePointerClick className="w-6 h-6 text-blue-500" />}
            label="Engagement"
            value="42s"
            desc="Temps de réaction moyen"
          />
          <div className="bg-emerald-600 rounded-[2.5rem] p-8 text-white shadow-xl shadow-emerald-100 flex flex-col justify-center items-center text-center space-y-4">
            <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center border border-white/30 backdrop-blur-md">
              <TrendingUp className="w-10 h-10 text-white" />
            </div>
            <h5 className="text-2xl font-black">Santé Financière</h5>
            <p className="text-emerald-100 font-medium">Votre score a augmenté de <span className="text-white font-black underline underline-offset-4">8 points</span> grâce aux reconversions.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCardSmall: React.FC<{ icon: React.ReactNode; label: string; value: string; desc: string }> = ({ icon, label, value, desc }) => (
  <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm flex items-center gap-6 hover:shadow-xl transition-all group">
    <div className="p-4 bg-slate-50 rounded-3xl group-hover:bg-blue-50 transition-colors">
      {icon}
    </div>
    <div>
      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{label}</p>
      <p className="text-3xl font-black text-slate-900 tracking-tighter">{value}</p>
      <p className="text-xs text-slate-500 font-medium mt-1">{desc}</p>
    </div>
  </div>
);

export default Dashboard;
