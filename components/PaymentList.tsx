
import React, { useState, useMemo } from 'react';
import { 
  Search, 
  CreditCard, 
  CheckCircle, 
  Clock, 
  AlertTriangle, 
  Download, 
  Plus,
  SortAsc,
  SortDesc,
  Coins,
  FileSpreadsheet,
  Calendar,
  Filter as FilterIcon,
  Hash,
  X,
  User,
  Check,
  FileText
} from 'lucide-react';
import { Payment, Student, PaymentStatus } from '../types';
import { jsPDF } from 'jspdf';

interface PaymentListProps {
  payments: Payment[];
  students: Student[];
  setPayments: React.Dispatch<React.SetStateAction<Payment[]>>;
}

type SortField = 'date' | 'amount';
type SortDirection = 'asc' | 'desc' | 'none';

const PaymentList: React.FC<PaymentListProps> = ({ payments, students, setPayments }) => {
  const [filter, setFilter] = useState<PaymentStatus | 'all'>('all');
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortDirection, setSortDirection] = useState<SortDirection>('none');
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState<string | null>(null);

  const [newPayment, setNewPayment] = useState<Partial<Payment>>({
    studentId: students[0]?.id || '',
    amount: 0,
    dueDate: new Date().toISOString().split('T')[0],
    type: 'tuition',
    status: 'pending'
  });

  const processedPayments = useMemo(() => {
    let result = payments.filter(p => {
      const matchesStatus = filter === 'all' || p.status === filter;
      const student = students.find(s => s.id === p.studentId);
      
      const searchLower = searchTerm.toLowerCase();
      const studentName = student ? `${student.firstName} ${student.lastName}`.toLowerCase() : '';
      const receiptNumber = p.receiptNumber ? p.receiptNumber.toLowerCase() : '';
      
      const matchesSearch = studentName.includes(searchLower) || receiptNumber.includes(searchLower);
      
      return matchesStatus && matchesSearch;
    });

    if (sortDirection !== 'none') {
      result = [...result].sort((a, b) => {
        if (sortField === 'date') {
          return sortDirection === 'asc' 
            ? a.dueDate.localeCompare(b.dueDate)
            : b.dueDate.localeCompare(a.dueDate);
        } else {
          return sortDirection === 'asc' ? a.amount - b.amount : b.amount - a.amount;
        }
      });
    }

    return result;
  }, [payments, filter, sortField, sortDirection, searchTerm, students]);

  const handleAddPayment = () => {
    if (!newPayment.studentId || !newPayment.amount) return;

    const paymentToAdd: Payment = {
      id: `p${Date.now()}`,
      studentId: newPayment.studentId,
      amount: Number(newPayment.amount),
      dueDate: newPayment.dueDate || new Date().toISOString().split('T')[0],
      status: newPayment.status as PaymentStatus,
      type: newPayment.type as any,
      receiptNumber: newPayment.status === 'paid' ? `REC-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}` : undefined,
      paidDate: newPayment.status === 'paid' ? new Date().toISOString().split('T')[0] : undefined
    };

    setPayments(prev => [paymentToAdd, ...prev]);
    setIsModalOpen(false);
    setNewPayment({
      studentId: students[0]?.id || '',
      amount: 0,
      dueDate: new Date().toISOString().split('T')[0],
      type: 'tuition',
      status: 'pending'
    });
  };

  const handleDownloadReceipt = async (payment: Payment) => {
    setIsGeneratingPdf(payment.id);
    const student = students.find(s => s.id === payment.studentId);
    
    try {
      // Small delay to show the spinner for better UX
      await new Promise(resolve => setTimeout(resolve, 600));

      const doc = new jsPDF();
      
      // 1. Header with Brand Blue
      doc.setFillColor(59, 130, 246); // Blue-600
      doc.rect(0, 0, 210, 45, 'F');
      
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(28);
      doc.setFont('helvetica', 'bold');
      doc.text('EduPay Pro', 20, 28);
      
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.text('PLATEFORME DE GESTION SCOLAIRE', 20, 36);
      
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('REÇU DE PAIEMENT', 150, 28);

      // 2. Receipt Main Metadata
      doc.setTextColor(30, 41, 59); // Slate-800
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.text('Détails de la transaction', 20, 60);
      
      doc.setDrawColor(226, 232, 240); // Slate-200
      doc.line(20, 65, 190, 65);

      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.text(`Référence : ${payment.receiptNumber || 'BROUILLON'}`, 20, 75);
      doc.text(`Date de paiement : ${payment.paidDate || payment.dueDate}`, 20, 82);
      doc.text(`Mode de paiement : ${payment.paymentMethod || 'Virement/Espèces'}`, 20, 89);

      // 3. Student & Class Section
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.text('Élève concerné', 20, 110);
      doc.line(20, 115, 190, 115);
      
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.text(`Nom Complet : ${student?.firstName} ${student?.lastName}`, 20, 125);
      doc.text(`Classe : ${student?.className}`, 20, 132);
      doc.text(`Statut Scolaire : ${student?.status.toUpperCase()}`, 20, 139);

      // 4. Financial Table
      doc.setFillColor(248, 250, 252); // Slate-50
      doc.rect(20, 160, 170, 12, 'F');
      doc.setFont('helvetica', 'bold');
      doc.text('DESCRIPTION DES FRAIS', 25, 168);
      doc.text('MONTANT', 160, 168);

      doc.setFont('helvetica', 'normal');
      const typeLabel = payment.type === 'tuition' ? 'Frais de Scolarité Annuels' : 
                        payment.type === 'registration' ? 'Frais d\'Inscription & Dossier' :
                        payment.type === 'canteen' ? 'Service Restauration (Cantine)' : 'Frais de Transport Scolaire';
      
      doc.text(typeLabel, 25, 185);
      doc.text(`${payment.amount.toLocaleString()} €`, 160, 185);
      
      doc.setDrawColor(241, 245, 249);
      doc.line(20, 192, 190, 192);

      // 5. Total and Status Stamp
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('TOTAL PAYÉ', 110, 210);
      doc.text(`${payment.amount.toLocaleString()} €`, 160, 210);

      if (payment.status === 'paid') {
        doc.setDrawColor(16, 185, 129); // Emerald-500
        doc.setTextColor(16, 185, 129);
        doc.rect(150, 230, 40, 15);
        doc.setFontSize(16);
        doc.text('PAYÉ', 160, 240);
      }

      // 6. Footer
      doc.setFontSize(9);
      doc.setTextColor(148, 163, 184); // Slate-400
      doc.text('Ce document fait office de preuve de paiement officielle.', 105, 275, { align: 'center' });
      doc.text('EduPay Pro - Système de Gestion Scolaire Centralisé', 105, 282, { align: 'center' });

      doc.save(`Recu_${student?.lastName}_${payment.receiptNumber || 'Payment'}.pdf`);
    } catch (err) {
      console.error('Erreur lors de la génération du PDF:', err);
    } finally {
      setIsGeneratingPdf(null);
    }
  };

  const handleExportCSV = () => {
    const headers = ["Élève", "Classe", "Type", "Montant", "Date Échéance", "Statut", "Reçu"];
    const rows = processedPayments.map(p => {
      const student = students.find(s => s.id === p.studentId);
      return [
        `"${student?.firstName} ${student?.lastName}"`,
        `"${student?.className}"`,
        `"${p.type}"`,
        p.amount,
        p.dueDate,
        `"${p.status}"`,
        `"${p.receiptNumber || 'N/A'}"`
      ];
    });

    const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `paiements_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getStatusStyle = (status: PaymentStatus) => {
    switch (status) {
      case 'paid': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case 'overdue': return 'bg-rose-100 text-rose-700 border-rose-200';
      case 'pending': return 'bg-amber-100 text-amber-700 border-amber-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="p-4 md:p-8 space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Suivi Financier</h2>
          <p className="text-slate-500 text-sm">Gestion des encaissements et recouvrement</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button 
            onClick={handleExportCSV}
            className="flex-1 md:flex-none bg-white text-slate-700 border border-slate-200 px-4 py-2.5 rounded-xl hover:bg-slate-50 flex items-center justify-center gap-2 shadow-sm transition-all active:scale-95 font-medium"
          >
            <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
            <span>Exporter</span>
          </button>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex-1 md:flex-none bg-blue-600 text-white px-4 py-2.5 rounded-xl hover:bg-blue-700 flex items-center justify-center gap-2 shadow-lg shadow-blue-200 transition-all active:scale-95 font-bold"
          >
            <Plus className="w-5 h-5" />
            Nouveau paiement
          </button>
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input 
              type="text" 
              placeholder="Rechercher par nom d'élève ou N° de reçu..." 
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition-all placeholder:text-slate-400"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex overflow-x-auto pb-1 gap-2 scrollbar-hide">
            {['all', 'paid', 'pending', 'overdue'].map((s) => (
              <button
                key={s}
                onClick={() => setFilter(s as any)}
                className={`px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all border ${
                  filter === s 
                    ? 'bg-slate-900 text-white border-slate-900 shadow-md' 
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                {s === 'all' ? 'Tous' : s === 'paid' ? 'Payés' : s === 'pending' ? 'En attente' : 'Retards'}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-100">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-widest">
              <Calendar className="w-4 h-4" /> Trier par Date
            </div>
            <div className="flex bg-slate-100 p-1 rounded-lg">
              <button 
                onClick={() => { setSortField('date'); setSortDirection('asc'); }}
                className={`p-1.5 rounded-md transition-all ${sortField === 'date' && sortDirection === 'asc' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
              >
                <SortAsc className="w-4 h-4" />
              </button>
              <button 
                onClick={() => { setSortField('date'); setSortDirection('desc'); }}
                className={`p-1.5 rounded-md transition-all ${sortField === 'date' && sortDirection === 'desc' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
              >
                <SortDesc className="w-4 h-4" />
              </button>
            </div>
          </div>
          <button 
            onClick={() => setSortDirection('none')}
            className="text-xs font-bold text-blue-600 hover:text-blue-700 underline underline-offset-4"
          >
            Réinitialiser le tri
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-500 text-[10px] uppercase font-black tracking-widest">
              <tr>
                <th className="px-6 py-4">Type</th>
                <th className="px-6 py-4">Montant</th>
                <th className="px-6 py-4">Échéance</th>
                <th className="px-6 py-4">Statut</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {processedPayments.map(payment => {
                const student = students.find(s => s.id === payment.studentId);
                const isGenerating = isGeneratingPdf === payment.id;
                
                return (
                  <tr key={payment.id} className="hover:bg-blue-50/20 transition-colors group">
                    <td className="px-6 py-4">
                      <span className="text-xs font-semibold text-slate-600 capitalize bg-slate-100 px-2 py-1 rounded-md">
                        {payment.type === 'tuition' ? 'Scolarité' : 
                         payment.type === 'registration' ? 'Inscription' :
                         payment.type === 'canteen' ? 'Cantine' : 'Transport'}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-black text-slate-900 text-lg">{payment.amount}€</td>
                    <td className="px-6 py-4">
                      <p className={`text-sm font-medium ${payment.status === 'overdue' ? 'text-rose-600' : 'text-slate-600'}`}>
                        {new Date(payment.dueDate).toLocaleDateString('fr-FR')}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black border ${getStatusStyle(payment.status)} w-fit uppercase tracking-tighter`}>
                        {payment.status === 'paid' ? <CheckCircle className="w-3.5 h-3.5" /> : payment.status === 'overdue' ? <AlertTriangle className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                        <span>{payment.status === 'paid' ? 'Réglé' : payment.status === 'overdue' ? 'Retard' : 'Attente'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => handleDownloadReceipt(payment)}
                        disabled={isGenerating}
                        className={`p-2 rounded-xl transition-all relative ${
                          isGenerating 
                            ? 'text-blue-600 bg-blue-50 cursor-not-allowed' 
                            : 'text-slate-400 hover:text-blue-600 hover:bg-blue-50'
                        }`}
                        title="Télécharger le reçu PDF"
                      >
                        {isGenerating ? (
                          <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                        ) : (
                          <Download className="w-5 h-5" />
                        )}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-lg p-8 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-blue-50 rounded-2xl">
                  <Plus className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className="text-2xl font-black text-slate-900">Enregistrer un paiement</h3>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                <X className="w-6 h-6 text-slate-400" />
              </button>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Élève</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
                  <select 
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 appearance-none font-bold text-slate-700"
                    value={newPayment.studentId}
                    onChange={e => setNewPayment({...newPayment, studentId: e.target.value})}
                  >
                    {students.map(s => <option key={s.id} value={s.id}>{s.firstName} {s.lastName} ({s.className})</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Montant (€)</label>
                  <div className="relative">
                    <Coins className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
                    <input 
                      type="number" 
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 font-bold"
                      value={newPayment.amount}
                      onChange={e => setNewPayment({...newPayment, amount: Number(e.target.value)})}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Type</label>
                  <select 
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 font-bold text-slate-700"
                    value={newPayment.type}
                    onChange={e => setNewPayment({...newPayment, type: e.target.value as any})}
                  >
                    <option value="tuition">Scolarité</option>
                    <option value="registration">Inscription</option>
                    <option value="canteen">Cantine</option>
                    <option value="transport">Transport</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Date d'échéance</label>
                  <input 
                    type="date" 
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 font-bold text-slate-700"
                    value={newPayment.dueDate}
                    onChange={e => setNewPayment({...newPayment, dueDate: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Statut Initial</label>
                  <select 
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 font-bold text-slate-700"
                    value={newPayment.status}
                    onChange={e => setNewPayment({...newPayment, status: e.target.value as any})}
                  >
                    <option value="pending">En attente</option>
                    <option value="paid">Payé immédiatement</option>
                  </select>
                </div>
              </div>

              <button 
                onClick={handleAddPayment}
                className="w-full bg-blue-600 text-white py-4 rounded-2xl font-black text-lg shadow-xl shadow-blue-200 hover:bg-blue-700 transition-all flex items-center justify-center gap-2 active:scale-95"
              >
                <Check className="w-6 h-6" />
                Valider le paiement
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PaymentList;
