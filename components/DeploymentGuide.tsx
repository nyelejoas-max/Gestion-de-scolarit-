
import React from 'react';
import { Rocket, Database, Server, Globe, Key, Code2, CheckCircle2, Terminal, Copy, ExternalLink } from 'lucide-react';

const DeploymentGuide: React.FC = () => {
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('Copié dans le presse-papier !');
  };

  return (
    <div className="p-4 md:p-10 space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="space-y-2">
        <h2 className="text-4xl font-black text-slate-900 tracking-tight">Infrastructure & Déploiement</h2>
        <p className="text-slate-500 font-medium text-lg">Guide technique pour passer en production.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Step 1: Database */}
        <div className="bg-white rounded-[2.5rem] p-8 border border-slate-200 shadow-sm space-y-6">
          <div className="flex items-center gap-4">
            <div className="bg-emerald-100 p-3 rounded-2xl">
              <Database className="w-6 h-6 text-emerald-600" />
            </div>
            <div>
              <h3 className="text-xl font-black text-slate-900">1. Base de Données (SQL)</h3>
              <p className="text-sm text-slate-500 font-medium">Recommandé : Supabase (PostgreSQL)</p>
            </div>
          </div>
          
          <div className="bg-slate-900 rounded-2xl p-5 relative group">
            <button 
              onClick={() => copyToClipboard('CREATE TABLE students (\n  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),\n  first_name TEXT NOT NULL,\n  last_name TEXT NOT NULL,\n  class_name TEXT,\n  status TEXT DEFAULT \'active\'\n);')}
              className="absolute top-4 right-4 text-slate-500 hover:text-white transition-colors"
            >
              <Copy className="w-4 h-4" />
            </button>
            <pre className="text-[10px] md:text-xs text-emerald-400 font-mono overflow-x-auto">
{`-- Schéma initial recommandé
CREATE TABLE students (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  class_name TEXT,
  guardians JSONB,
  status TEXT DEFAULT 'active'
);

CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID REFERENCES students(id),
  amount DECIMAL NOT NULL,
  status TEXT,
  due_date DATE
);`}
            </pre>
          </div>
          <div className="flex items-center gap-2 text-emerald-600 font-bold text-xs uppercase tracking-widest">
            <CheckCircle2 className="w-4 h-4" />
            Tranzactionnel & Relationnel
          </div>
        </div>

        {/* Step 2: Backend */}
        <div className="bg-white rounded-[2.5rem] p-8 border border-slate-200 shadow-sm space-y-6">
          <div className="flex items-center gap-4">
            <div className="bg-blue-100 p-3 rounded-2xl">
              <Server className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h3 className="text-xl font-black text-slate-900">2. API Backend</h3>
              <p className="text-sm text-slate-500 font-medium">Node.js + Express + Prisma</p>
            </div>
          </div>
          
          <div className="space-y-4">
            <p className="text-sm text-slate-600 leading-relaxed font-medium">
              Pour connecter ce frontend à la DB, créez un serveur Node.js. Prisma servira d'ORM pour garantir la sécurité des types.
            </p>
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex items-center justify-between">
              <code className="text-xs font-black text-blue-600">npm install @prisma/client express</code>
              <Terminal className="w-4 h-4 text-slate-400" />
            </div>
          </div>
        </div>

        {/* Step 3: Deployment */}
        <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white space-y-6 lg:col-span-2">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="bg-blue-600 p-3 rounded-2xl">
                <Rocket className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-black">3. Déploiement Continu (CI/CD)</h3>
                <p className="text-sm text-slate-400 font-medium">Vercel (Frontend) & Railway (Backend)</p>
              </div>
            </div>
            <a 
              href="https://vercel.com/new" 
              target="_blank" 
              className="bg-white text-slate-900 px-6 py-3 rounded-xl font-black text-sm flex items-center gap-2 hover:bg-blue-50 transition-colors"
            >
              Déployer sur Vercel
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6">
            <EnvCard 
              icon={<Key className="w-5 h-5" />}
              label="API_KEY"
              desc="Clé Gemini pour les insights IA"
            />
            <EnvCard 
              icon={<Database className="w-5 h-5" />}
              label="DATABASE_URL"
              desc="Lien de connexion PostgreSQL"
            />
            <EnvCard 
              icon={<Globe className="w-5 h-5" />}
              label="FRONTEND_URL"
              desc="URL finale de votre application"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

const EnvCard: React.FC<{ icon: React.ReactNode; label: string; desc: string }> = ({ icon, label, desc }) => (
  <div className="bg-white/5 border border-white/10 p-5 rounded-2xl">
    <div className="text-blue-400 mb-3">{icon}</div>
    <p className="text-sm font-black text-white mb-1 uppercase tracking-widest">{label}</p>
    <p className="text-[10px] text-slate-400 font-medium">{desc}</p>
  </div>
);

export default DeploymentGuide;
