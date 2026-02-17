
import React, { useState } from 'react';
import { Bell, Send, Info, ShieldAlert, Sparkles, Wand2, Mail, MessageSquare, History, CheckCircle2 } from 'lucide-react';
import { Payment, Student } from '../types';
import { generateReminderTemplate } from '../geminiService';

interface ReminderSettingsProps {
  payments: Payment[];
  students: Student[];
}

interface SentReminder {
  id: string;
  studentName: string;
  type: string;
  date: string;
  status: 'sent' | 'failed';
  channel: string;
}

const ReminderSettings: React.FC<ReminderSettingsProps> = ({ payments, students }) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedSeverity, setSelectedSeverity] = useState<'friendly' | 'firm' | 'urgent'>('friendly');
  const [previewTemplate, setPreviewTemplate] = useState<{ subject: string; body: string } | null>(null);
  const [reminderHistory, setReminderHistory] = useState<SentReminder[]>([]);
  const [isSending, setIsSending] = useState(false);

  const overdueCount = payments.filter(p => p.status === 'overdue').length;

  const handleGenerateSmartTemplate = async () => {
    setIsGenerating(true);
    const demoPayment = payments.find(p => p.status === 'overdue') || payments[0];
    const demoStudent = students.find(s => s.id === demoPayment.studentId) || students[0];

    const template = await generateReminderTemplate(
      `${demoStudent.firstName} ${demoStudent.lastName}`,
      demoPayment.amount,
      demoPayment.dueDate,
      selectedSeverity
    );
    
    setPreviewTemplate(template);
    setIsGenerating(false);
  };

  const handleSendReminder = () => {
    if (!previewTemplate) return;
    setIsSending(true);
    
    // Simulate API delay
    setTimeout(() => {
      const demoPayment = payments.find(p => p.status === 'overdue') || payments[0];
      const demoStudent = students.find(s => s.id === demoPayment.studentId) || students[0];
      
      const newHistoryItem: SentReminder = {
        id: Date.now().toString(),
        studentName: `${demoStudent.firstName} ${demoStudent.lastName}`,
        type: selectedSeverity === 'friendly' ? 'Préventif' : 'Impayé',
        date: new Date().toLocaleString('fr-FR'),
        status: 'sent',
        channel: 'Multi-canal'
      };

      setReminderHistory([newHistoryItem, ...reminderHistory]);
      setIsSending(false);
      setPreviewTemplate(null);
    }, 1500);
  };

  return (
    <div className="p-4 md:p-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">Relances Automatisées</h2>
          <p className="text-gray-500">Configuration de l'assistant de recouvrement intelligent</p>
        </div>
        <div className="flex items-center gap-2 bg-red-50 text-red-700 px-4 py-2 rounded-lg border border-red-100">
          <ShieldAlert className="w-5 h-5" />
          <span className="font-bold">{overdueCount} Impayés critiques</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Configuration Panel */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-6">
            <h3 className="font-semibold flex items-center gap-2">
              <Bell className="w-5 h-5 text-blue-600" />
              Paramètres des Déclencheurs
            </h3>
            
            <div className="space-y-4">
              <TriggerToggle label="Préventif (J-3)" enabled={true} />
              <TriggerToggle label="Échéance (Jour J)" enabled={true} />
              <TriggerToggle label="Relance 1 (J+7)" enabled={true} />
              <TriggerToggle label="Relance 2 (J+15)" enabled={false} />
            </div>

            <div className="pt-6 border-t border-gray-100">
              <h4 className="text-sm font-semibold mb-3">Canaux actifs</h4>
              <div className="flex gap-4">
                <ChannelBadge icon={<Mail />} label="Email" active={true} />
                <ChannelBadge icon={<MessageSquare />} label="SMS" active={true} />
              </div>
            </div>
          </div>

          {/* History Panel */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-gray-100 bg-gray-50 flex items-center gap-2">
              <History className="w-5 h-5 text-gray-500" />
              <h3 className="font-semibold">Dernières relances envoyées</h3>
            </div>
            <div className="divide-y divide-gray-100 max-h-[300px] overflow-y-auto">
              {reminderHistory.length === 0 ? (
                <p className="p-8 text-center text-gray-400 text-sm italic">Aucun historique récent</p>
              ) : (
                reminderHistory.map(item => (
                  <div key={item.id} className="p-4 flex items-center justify-between text-sm">
                    <div>
                      <p className="font-bold">{item.studentName}</p>
                      <p className="text-xs text-gray-500">{item.date} • {item.type}</p>
                    </div>
                    <div className="flex items-center gap-1 text-green-600 font-bold text-xs uppercase">
                      <CheckCircle2 className="w-3 h-3" />
                      Envoyé
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Smart Template Generator with Gemini */}
        <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-6 rounded-xl shadow-lg text-white space-y-4 h-fit sticky top-8">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold flex items-center gap-2 text-lg">
              <Sparkles className="w-5 h-5 text-yellow-300" />
              Assistant de Rédaction Gemini
            </h3>
          </div>
          
          <p className="text-blue-100 text-sm leading-relaxed">
            Générez des messages contextuels. Le ton s'adaptera automatiquement selon l'historique de l'élève.
          </p>

          <div className="space-y-4 mt-6">
            <div>
              <label className="text-xs font-bold uppercase text-blue-200 mb-2 block tracking-widest">Gravité du rappel</label>
              <div className="flex gap-2">
                {['friendly', 'firm', 'urgent'].map((t) => (
                  <button 
                    key={t}
                    onClick={() => setSelectedSeverity(t as any)}
                    className={`flex-1 py-2.5 text-xs font-bold rounded-xl border transition-all ${
                      selectedSeverity === t 
                        ? 'bg-white text-blue-700 border-white shadow-md' 
                        : 'bg-white/10 border-white/20 hover:bg-white/20'
                    }`}
                  >
                    {t === 'friendly' ? 'Courtois' : t === 'firm' ? 'Ferme' : 'Urgent'}
                  </button>
                ))}
              </div>
            </div>

            <button 
              onClick={handleGenerateSmartTemplate}
              disabled={isGenerating}
              className="w-full bg-blue-500 text-white py-4 rounded-2xl font-black flex items-center justify-center gap-2 hover:bg-blue-400 transition-all shadow-xl disabled:opacity-50 active:scale-95"
            >
              {isGenerating ? (
                <div className="w-6 h-6 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <Wand2 className="w-6 h-6" />
              )}
              {isGenerating ? 'IA en réflexion...' : 'Générer le message intelligent'}
            </button>

            {previewTemplate && (
              <div className="bg-white/10 rounded-2xl p-6 border border-white/20 animate-in fade-in slide-in-from-bottom-4 duration-500 shadow-inner">
                <div className="flex items-center justify-between mb-4">
                  <div className="text-xs font-black text-blue-200 uppercase tracking-widest">Aperçu : {previewTemplate.subject}</div>
                  <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
                </div>
                <p className="text-sm leading-relaxed text-blue-50 italic">
                  "{previewTemplate.body}"
                </p>
                <div className="mt-6 flex gap-3">
                  <button 
                    onClick={handleSendReminder}
                    disabled={isSending}
                    className="flex-1 bg-green-500 hover:bg-green-600 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 shadow-lg transition-all disabled:opacity-50"
                  >
                    {isSending ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                    Envoyer maintenant
                  </button>
                  <button 
                    onClick={() => setPreviewTemplate(null)}
                    className="px-4 bg-white/10 hover:bg-white/20 rounded-xl transition-all"
                  >
                    Effacer
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const TriggerToggle: React.FC<{ label: string; enabled: boolean }> = ({ label, enabled }) => (
  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100">
    <span className="text-sm font-bold text-gray-700">{label}</span>
    <button className={`w-12 h-6 rounded-full relative transition-colors ${enabled ? 'bg-blue-600' : 'bg-gray-300'}`}>
      <div className={`absolute top-1 bg-white w-4 h-4 rounded-full transition-all ${enabled ? 'right-1' : 'left-1 shadow-sm'}`}></div>
    </button>
  </div>
);

const ChannelBadge: React.FC<{ icon: React.ReactNode; label: string; active: boolean }> = ({ icon, label, active }) => (
  <div className={`flex flex-col items-center gap-2 flex-1 p-4 rounded-2xl border-2 transition-all cursor-pointer ${
    active ? 'border-blue-600 bg-blue-50 text-blue-600 shadow-md shadow-blue-50' : 'border-gray-50 bg-white text-gray-300'
  }`}>
    {React.isValidElement(icon) ? React.cloneElement(icon as React.ReactElement<any>, { className: 'w-6 h-6' }) : icon}
    <span className="text-[10px] font-black uppercase tracking-wider">{label}</span>
  </div>
);

export default ReminderSettings;
