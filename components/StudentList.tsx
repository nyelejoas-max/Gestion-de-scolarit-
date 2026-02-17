
import React, { useState, useRef } from 'react';
import { 
  Search, Filter, Plus, UserPlus, Phone, Mail, MoreHorizontal, 
  Users, X, Sparkles, ChevronLeft, ShieldCheck, Camera, 
  Coins, CreditCard, Check, Upload, Trash2, Calendar
} from 'lucide-react';
import { Student, User as UserType, Payment, PaymentStatus } from '../types';
import { generateStudentAcademicReport } from '../geminiService';

interface StudentListProps {
  students: Student[];
  setStudents: React.Dispatch<React.SetStateAction<Student[]>>;
  setPayments: React.Dispatch<React.SetStateAction<Payment[]>>;
  currentUser: UserType;
}

const StudentList: React.FC<StudentListProps> = ({ students, setStudents, setPayments, currentUser }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClass, setSelectedClass] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [aiReport, setAiReport] = useState<any>(null);
  const [loadingReport, setLoadingReport] = useState(false);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [newStudent, setNewStudent] = useState({
    firstName: '',
    lastName: '',
    dateOfBirth: '',
    className: 'CP-A',
    status: 'active' as const,
    guardianName: '',
    guardianPhone: '',
    guardianEmail: '',
    guardianRel: 'Parent',
    registrationFee: 150,
    tuitionFee: 1200
  });

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddStudent = () => {
    const studentId = `s${Date.now()}`;
    
    // 1. Create Student Object
    const studentToAdd: Student = {
      id: studentId,
      firstName: newStudent.firstName,
      lastName: newStudent.lastName,
      dateOfBirth: newStudent.dateOfBirth || new Date().toISOString().split('T')[0],
      className: newStudent.className,
      enrollmentDate: new Date().toISOString().split('T')[0],
      photo: photoPreview || `https://picsum.photos/seed/${studentId}/200`,
      guardians: [{
        name: newStudent.guardianName,
        phone: newStudent.guardianPhone,
        email: newStudent.guardianEmail,
        relationship: newStudent.guardianRel
      }],
      status: 'active'
    };

    // 2. Create Initial Payments
    const regPayment: Payment = {
      id: `p_reg_${Date.now()}`,
      studentId: studentId,
      amount: newStudent.registrationFee,
      dueDate: new Date().toISOString().split('T')[0],
      paidDate: new Date().toISOString().split('T')[0],
      status: 'paid',
      type: 'registration',
      receiptNumber: `REG-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`
    };

    const tuitionPayment: Payment = {
      id: `p_tui_${Date.now()}`,
      studentId: studentId,
      amount: newStudent.tuitionFee,
      dueDate: `${new Date().getFullYear()}-10-05`,
      status: 'pending',
      type: 'tuition'
    };

    setStudents(prev => [studentToAdd, ...prev]);
    setPayments(prev => [regPayment, tuitionPayment, ...prev]);
    setIsModalOpen(false);
    resetForm();
  };

  const resetForm = () => {
    setNewStudent({
      firstName: '',
      lastName: '',
      dateOfBirth: '',
      className: 'CP-A',
      status: 'active',
      guardianName: '',
      guardianPhone: '',
      guardianEmail: '',
      guardianRel: 'Parent',
      registrationFee: 150,
      tuitionFee: 1200
    });
    setPhotoPreview(null);
  };

  const getAiReport = async (student: Student) => {
    setLoadingReport(true);
    const report = await generateStudentAcademicReport(student.firstName, student.className, student.status);
    setAiReport(report);
    setLoadingReport(false);
  };

  const filteredStudents = students.filter(s => {
    const matchesSearch = `${s.firstName} ${s.lastName}`.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesClass = selectedClass === 'All' || s.className === selectedClass;
    return matchesSearch && matchesClass;
  });

  const classes = Array.from(new Set(students.map(s => s.className)));

  return (
    <div className="p-4 md:p-8 space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black text-slate-900">Registre des Élèves</h2>
          <p className="text-slate-500 font-medium">Gestion administrative et académique</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-blue-600 text-white px-6 py-3 rounded-2xl font-black flex items-center justify-center gap-2 shadow-xl shadow-blue-200 hover:scale-105 transition-all active:scale-95"
        >
          <UserPlus className="w-5 h-5" />
          Nouvelle Inscription
        </button>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Élèves</p>
          <p className="text-2xl font-black text-slate-900">{students.length}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Actifs</p>
          <p className="text-2xl font-black text-emerald-600">{students.filter(s => s.status === 'active').length}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Classes</p>
          <p className="text-2xl font-black text-blue-600">{classes.length}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Nvx ce mois</p>
          <p className="text-2xl font-black text-indigo-600">+4</p>
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
          <input 
            type="text" 
            placeholder="Rechercher un élève..." 
            className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          <select 
            className="px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-600 outline-none focus:ring-2 focus:ring-blue-500"
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
          >
            <option value="All">Toutes les classes</option>
            {classes.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredStudents.map(student => (
          <div 
            key={student.id} 
            onClick={() => setSelectedStudent(student)}
            className="bg-white rounded-[2rem] border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer group overflow-hidden"
          >
            <div className="p-6 flex items-center gap-4">
              <div className="relative">
                <img src={student.photo} alt="" className="w-16 h-16 rounded-2xl object-cover ring-4 ring-slate-50 group-hover:ring-blue-50 transition-all" />
                <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white ${student.status === 'active' ? 'bg-emerald-500' : 'bg-slate-300'}`}></div>
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-black text-slate-900 truncate">{student.firstName} {student.lastName}</h3>
                <p className="text-xs font-bold text-blue-600 uppercase tracking-widest">{student.className}</p>
                <div className="flex items-center gap-2 mt-1 text-slate-400">
                  <Phone className="w-3 h-3" />
                  <span className="text-[10px] font-medium">{student.guardians[0]?.phone}</span>
                </div>
              </div>
              <ChevronLeft className="w-5 h-5 text-slate-300 rotate-180 group-hover:text-blue-600 transition-colors" />
            </div>
          </div>
        ))}
      </div>

      {/* MODAL INSCRIPTION COMPLETE */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="sticky top-0 bg-white/80 backdrop-blur-md px-8 py-6 border-b border-slate-100 flex items-center justify-between z-10">
              <div className="flex items-center gap-4">
                <div className="bg-blue-600 p-3 rounded-2xl shadow-lg shadow-blue-100">
                  <UserPlus className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-2xl font-black text-slate-900">Nouvelle Inscription</h3>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Dossier complet & Comptabilité</p>
                </div>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                <X className="w-6 h-6 text-slate-400" />
              </button>
            </div>

            <div className="p-8 space-y-10">
              {/* Section 1: Photo & Identité */}
              <div className="space-y-6">
                <div className="flex items-center gap-2 text-blue-600">
                  <ShieldCheck className="w-5 h-5" />
                  <h4 className="font-black uppercase text-xs tracking-[0.2em]">Identité de l'élève</h4>
                </div>
                
                <div className="flex flex-col md:flex-row gap-8 items-start">
                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="w-32 h-32 md:w-40 md:h-40 rounded-3xl bg-slate-50 border-2 border-dashed border-slate-200 flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-blue-50 hover:border-blue-200 transition-all group overflow-hidden relative"
                  >
                    {photoPreview ? (
                      <img src={photoPreview} className="w-full h-full object-cover" alt="Preview" />
                    ) : (
                      <>
                        <Camera className="w-8 h-8 text-slate-300 group-hover:text-blue-400" />
                        <span className="text-[10px] font-black text-slate-400 uppercase text-center px-4">Cliquer pour la photo</span>
                      </>
                    )}
                    <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handlePhotoUpload} />
                  </div>

                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Prénom</label>
                      <input 
                        type="text" 
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-bold"
                        value={newStudent.firstName}
                        onChange={e => setNewStudent({...newStudent, firstName: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Nom</label>
                      <input 
                        type="text" 
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-bold"
                        value={newStudent.lastName}
                        onChange={e => setNewStudent({...newStudent, lastName: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Date de naissance</label>
                      <div className="relative">
                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input 
                          type="date" 
                          className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-bold"
                          value={newStudent.dateOfBirth}
                          onChange={e => setNewStudent({...newStudent, dateOfBirth: e.target.value})}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Classe affectée</label>
                      <select 
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-700 focus:ring-2 focus:ring-blue-500 outline-none"
                        value={newStudent.className}
                        onChange={e => setNewStudent({...newStudent, className: e.target.value})}
                      >
                        <option value="CP-A">CP-A</option>
                        <option value="CP-B">CP-B</option>
                        <option value="CE1-A">CE1-A</option>
                        <option value="CE2-B">CE2-B</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              {/* Section 2: Tuteurs */}
              <div className="space-y-6">
                <div className="flex items-center gap-2 text-blue-600">
                  <Users className="w-5 h-5" />
                  <h4 className="font-black uppercase text-xs tracking-[0.2em]">Contact des Tuteurs</h4>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Nom du Tuteur</label>
                    <input 
                      type="text" 
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-bold"
                      value={newStudent.guardianName}
                      onChange={e => setNewStudent({...newStudent, guardianName: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Lien de parenté</label>
                    <select 
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold"
                      value={newStudent.guardianRel}
                      onChange={e => setNewStudent({...newStudent, guardianRel: e.target.value})}
                    >
                      <option value="Père">Père</option>
                      <option value="Mère">Mère</option>
                      <option value="Oncle/Tante">Oncle/Tante</option>
                      <option value="Tuteur légal">Tuteur légal</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Téléphone</label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input 
                        type="tel" 
                        className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-bold"
                        value={newStudent.guardianPhone}
                        onChange={e => setNewStudent({...newStudent, guardianPhone: e.target.value})}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Email</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input 
                        type="email" 
                        className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-bold"
                        value={newStudent.guardianEmail}
                        onChange={e => setNewStudent({...newStudent, guardianEmail: e.target.value})}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Section 3: Finances Initiales */}
              <div className="bg-slate-900 rounded-[2rem] p-8 text-white space-y-6">
                <div className="flex items-center gap-2 text-blue-400">
                  <Coins className="w-5 h-5" />
                  <h4 className="font-black uppercase text-xs tracking-[0.2em]">Configuration Financière</h4>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Frais d'Inscription (€)</label>
                      <span className="text-[10px] font-black bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full uppercase">Payé ce jour</span>
                    </div>
                    <div className="relative">
                      <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                      <input 
                        type="number" 
                        className="w-full pl-10 pr-4 py-3 bg-white/10 border border-white/20 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-black text-white"
                        value={newStudent.registrationFee}
                        onChange={e => setNewStudent({...newStudent, registrationFee: Number(e.target.value)})}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Scolarité Annuelle (€)</label>
                      <span className="text-[10px] font-black bg-amber-500/20 text-amber-400 px-2 py-0.5 rounded-full uppercase">À échéance</span>
                    </div>
                    <div className="relative">
                      <Coins className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                      <input 
                        type="number" 
                        className="w-full pl-10 pr-4 py-3 bg-white/10 border border-white/20 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-black text-white"
                        value={newStudent.tuitionFee}
                        onChange={e => setNewStudent({...newStudent, tuitionFee: Number(e.target.value)})}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-6 flex gap-4">
                <button 
                  onClick={resetForm}
                  className="flex-1 py-4 text-slate-500 font-black uppercase text-sm tracking-widest hover:bg-slate-50 rounded-2xl transition-all"
                >
                  Effacer
                </button>
                <button 
                  onClick={handleAddStudent}
                  disabled={!newStudent.firstName || !newStudent.lastName}
                  className="flex-[2] bg-blue-600 text-white py-4 rounded-2xl font-black text-lg shadow-xl shadow-blue-200 hover:bg-blue-700 transition-all flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50"
                >
                  <Check className="w-6 h-6" />
                  Valider l'Inscription
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* STUDENT DETAILS MODAL */}
      {selectedStudent && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] w-full max-w-lg p-8 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-start mb-8">
              <div className="flex items-center gap-4">
                <img src={selectedStudent.photo} className="w-20 h-20 rounded-3xl object-cover border-4 border-slate-50" alt="" />
                <div>
                  <h3 className="text-2xl font-black text-slate-900">{selectedStudent.firstName} {selectedStudent.lastName}</h3>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black text-blue-600 uppercase tracking-widest">{selectedStudent.className}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${selectedStudent.status === 'active' ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-500'}`}>
                      {selectedStudent.status}
                    </span>
                  </div>
                </div>
              </div>
              <button onClick={() => setSelectedStudent(null)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                <X className="w-6 h-6 text-slate-400" />
              </button>
            </div>

            <div className="space-y-6">
              <div className="bg-slate-50 p-6 rounded-2xl space-y-4">
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <Users className="w-3 h-3" /> Parents / Tuteurs
                </h4>
                {selectedStudent.guardians.map((g, i) => (
                  <div key={i} className="space-y-2">
                    <p className="font-bold text-slate-900">{g.name} <span className="text-slate-400 font-medium text-xs">({g.relationship})</span></p>
                    <div className="flex gap-4">
                      <a href={`tel:${g.phone}`} className="flex items-center gap-2 text-xs font-bold text-blue-600 hover:underline">
                        <Phone className="w-3 h-3" /> {g.phone}
                      </a>
                      <a href={`mailto:${g.email}`} className="flex items-center gap-2 text-xs font-bold text-blue-600 hover:underline">
                        <Mail className="w-3 h-3" /> Email
                      </a>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-slate-100 pt-6">
                <button 
                  onClick={() => getAiReport(selectedStudent)}
                  disabled={loadingReport}
                  className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black flex items-center justify-center gap-2 hover:bg-slate-800 transition-all shadow-xl disabled:opacity-50"
                >
                  {loadingReport ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <Sparkles className="w-5 h-5 text-blue-400" />
                  )}
                  {loadingReport ? 'Analyse IA en cours...' : 'Générer Bilan Académique (IA)'}
                </button>
              </div>

              {aiReport && (
                <div className="bg-blue-50 border border-blue-100 p-6 rounded-2xl animate-in slide-in-from-top-4 duration-500 space-y-4">
                  <div>
                    <h5 className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-2">Forces</h5>
                    <div className="flex flex-wrap gap-2">
                      {aiReport.strengths.map((s: string, i: number) => (
                        <span key={i} className="px-2 py-1 bg-white text-blue-700 text-[10px] font-bold rounded-lg border border-blue-200">{s}</span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h5 className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-1">Commentaire global</h5>
                    <p className="text-sm text-slate-700 italic leading-relaxed">"{aiReport.overallComment}"</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentList;
