
import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  CreditCard, 
  Bell, 
  Plus, 
  LogOut,
  Calendar,
  BookOpen,
  ShieldAlert,
  Rocket
} from 'lucide-react';
import { MOCK_STUDENTS, MOCK_PAYMENTS, MOCK_CLASSES, MOCK_TEACHERS } from './mockData';
import { Student, Payment, SchoolClass, Teacher, User as UserType, UserRole, View } from './types';
import Dashboard from './components/Dashboard';
import StudentList from './components/StudentList';
import PaymentList from './components/PaymentList';
import ReminderSettings from './components/ReminderSettings';
import ClassList from './components/ClassList';
import DeploymentGuide from './components/DeploymentGuide';
import Auth from './components/Auth';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<UserType | null>(null);
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [students, setStudents] = useState<Student[]>(MOCK_STUDENTS);
  const [payments, setPayments] = useState<Payment[]>(MOCK_PAYMENTS);
  const [classes] = useState<SchoolClass[]>(MOCK_CLASSES);
  const [teachers] = useState<Teacher[]>(MOCK_TEACHERS);
  const [notification, setNotification] = useState<{message: string, type: 'success' | 'error'} | null>(null);

  useEffect(() => {
    try {
      const savedUser = localStorage.getItem('edupay_user');
      if (savedUser) {
        setCurrentUser(JSON.parse(savedUser));
      }
    } catch (e) {
      console.error("Erreur de lecture du localStorage", e);
      localStorage.removeItem('edupay_user');
    }
  }, []);

  const handleLogin = (user: UserType) => {
    setCurrentUser(user);
    localStorage.setItem('edupay_user', JSON.stringify(user));
    showToast(`Bienvenue, ${user.name} !`, 'success');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('edupay_user');
    setCurrentView('dashboard');
  };

  const showToast = (message: string, type: 'success' | 'error') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const permissions: Record<UserRole, View[]> = {
    admin: ['dashboard', 'students', 'payments', 'reminders', 'classes', 'deployment'],
    accountant: ['dashboard', 'payments', 'students'],
    teacher: ['dashboard', 'students', 'classes'],
    parent: ['dashboard', 'students']
  };

  const isAuthorized = (view: View) => {
    if (!currentUser) return false;
    return permissions[currentUser.role].includes(view);
  };

  const navigateTo = (view: View) => {
    if (isAuthorized(view)) {
      setCurrentView(view);
    } else {
      showToast("Accès restreint à votre rôle", "error");
    }
  };

  const renderContent = () => {
    if (!currentUser) return null;
    const effectiveView = isAuthorized(currentView) ? currentView : 'dashboard';

    switch (effectiveView) {
      case 'dashboard':
        return <Dashboard students={students} payments={payments} />;
      case 'students':
        return <StudentList students={students} setStudents={setStudents} setPayments={setPayments} currentUser={currentUser} />;
      case 'payments':
        return <PaymentList payments={payments} students={students} setPayments={setPayments} />;
      case 'reminders':
        return <ReminderSettings payments={payments} students={students} />;
      case 'classes':
        return <ClassList classes={classes} teachers={teachers} students={students} />;
      case 'deployment':
        return <DeploymentGuide />;
      default:
        return <Dashboard students={students} payments={payments} />;
    }
  };

  if (!currentUser) {
    return <Auth onLogin={handleLogin} />;
  }

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 pb-20 md:pb-0 md:pl-64">
      {notification && (
        <div className={`fixed top-4 right-4 z-[100] px-6 py-3 rounded-2xl shadow-2xl border flex items-center gap-3 animate-in slide-in-from-top-4 duration-300 ${
          notification.type === 'success' ? 'bg-emerald-600 border-emerald-500 text-white' : 'bg-rose-600 border-rose-500 text-white'
        }`}>
          {notification.type === 'success' ? <BookOpen className="w-5 h-5" /> : <ShieldAlert className="w-5 h-5" />}
          <span className="font-bold text-sm tracking-tight">{notification.message}</span>
        </div>
      )}

      {/* Sidebar Desktop */}
      <aside className="hidden md:flex flex-col fixed left-0 top-0 h-full w-64 bg-white border-r border-slate-200 z-30">
        <div className="p-8">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-xl shadow-lg shadow-blue-100">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-black text-slate-900 tracking-tighter">EduPay Pro</h1>
          </div>
        </div>
        <nav className="flex-1 px-4 space-y-1">
          <NavItem icon={<LayoutDashboard />} label="Tableau de bord" active={currentView === 'dashboard'} onClick={() => navigateTo('dashboard')} />
          {isAuthorized('students') && <NavItem icon={<Users />} label="Élèves" active={currentView === 'students'} onClick={() => navigateTo('students')} />}
          {isAuthorized('payments') && <NavItem icon={<CreditCard />} label="Finances" active={currentView === 'payments'} onClick={() => navigateTo('payments')} />}
          {isAuthorized('reminders') && <NavItem icon={<Bell />} label="Relances IA" active={currentView === 'reminders'} onClick={() => navigateTo('reminders')} />}
          {isAuthorized('classes') && <NavItem icon={<Calendar />} label="Classes" active={currentView === 'classes'} onClick={() => navigateTo('classes')} />}
          
          {isAuthorized('deployment') && (
            <div className="pt-4 mt-4 border-t border-slate-100">
              <NavItem icon={<Rocket />} label="Déploiement" active={currentView === 'deployment'} onClick={() => navigateTo('deployment')} />
            </div>
          )}
        </nav>
        <div className="p-4 border-t border-slate-200">
          <div className="flex items-center justify-between p-3 hover:bg-slate-50 rounded-2xl group transition-all">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-blue-600 font-bold overflow-hidden border border-slate-200">
                <img src={currentUser.avatar} alt="" className="w-full h-full object-cover" />
              </div>
              <div className="max-w-[110px]">
                <p className="text-sm font-black text-slate-900 truncate">{currentUser.name}</p>
                <p className="text-[9px] text-blue-600 uppercase font-black tracking-widest">{currentUser.role}</p>
              </div>
            </div>
            <button onClick={handleLogout} className="p-2 text-slate-400 hover:text-rose-600 transition-colors">
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Header Mobile */}
      <header className="md:hidden bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-2">
          <BookOpen className="w-6 h-6 text-blue-600" />
          <h1 className="text-lg font-black text-slate-900 tracking-tighter">EduPay Pro</h1>
        </div>
        <div className="w-8 h-8 rounded-lg bg-slate-100 overflow-hidden border border-slate-200">
          <img src={currentUser.avatar} alt="" className="w-full h-full object-cover" />
        </div>
      </header>

      <main className="flex-1 overflow-x-hidden">
        {renderContent()}
      </main>

      {/* Bottom Nav Mobile */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 flex items-center justify-around py-3 z-30 shadow-xl">
        <BottomNavItem icon={<LayoutDashboard className="w-6 h-6" />} active={currentView === 'dashboard'} onClick={() => navigateTo('dashboard')} />
        {isAuthorized('students') && <BottomNavItem icon={<Users className="w-6 h-6" />} active={currentView === 'students'} onClick={() => navigateTo('students')} />}
        <div className="bg-blue-600 rounded-2xl p-3 -mt-10 border-4 border-slate-50 shadow-xl shadow-blue-200 text-white transition-transform active:scale-90">
          <Plus className="w-6 h-6" />
        </div>
        {isAuthorized('payments') && <BottomNavItem icon={<CreditCard className="w-6 h-6" />} active={currentView === 'payments'} onClick={() => navigateTo('payments')} />}
        {isAuthorized('reminders') && <BottomNavItem icon={<Bell className="w-6 h-6" />} active={currentView === 'reminders'} onClick={() => navigateTo('reminders')} />}
      </nav>
    </div>
  );
};

const NavItem: React.FC<{ icon: React.ReactNode; label: string; active: boolean; onClick: () => void }> = ({ icon, label, active, onClick }) => (
  <button onClick={onClick} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${active ? 'bg-blue-600 text-white font-black shadow-lg shadow-blue-100' : 'text-slate-500 hover:bg-slate-50 font-bold'}`}>
    {React.isValidElement(icon) ? React.cloneElement(icon as React.ReactElement<any>, { className: `w-5 h-5 ${active ? 'text-white' : 'text-slate-400'}` }) : icon}
    <span className="text-sm">{label}</span>
  </button>
);

const BottomNavItem: React.FC<{ icon: React.ReactNode; active: boolean; onClick: () => void }> = ({ icon, active, onClick }) => (
  <button onClick={onClick} className={`p-2 transition-all active:scale-90 ${active ? 'text-blue-600' : 'text-slate-400'}`}>{icon}</button>
);

export default App;
