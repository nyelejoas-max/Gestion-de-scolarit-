
import React from 'react';
import { SchoolClass, Teacher, Student } from '../types';
import { Users, GraduationCap, Calendar, UserCheck } from 'lucide-react';

interface ClassListProps {
  classes: SchoolClass[];
  teachers: Teacher[];
  students: Student[];
}

const ClassList: React.FC<ClassListProps> = ({ classes, teachers, students }) => {
  return (
    <div className="p-4 md:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Organisation Pédagogique</h2>
          <p className="text-gray-500">Classes, enseignants et effectifs</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {classes.map(c => {
          const teacher = teachers.find(t => t.id === c.teacherId);
          const classStudentsCount = students.filter(s => s.className === c.name).length;
          const fillPercentage = (classStudentsCount / c.capacity) * 100;

          return (
            <div key={c.id} className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="bg-blue-600 p-4 text-white">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold uppercase tracking-wider opacity-80">{c.level}</span>
                  <div className="flex items-center gap-1 text-xs bg-white/20 px-2 py-0.5 rounded-full">
                    <Users className="w-3 h-3" />
                    {classStudentsCount}/{c.capacity}
                  </div>
                </div>
                <h3 className="text-xl font-bold">{c.name}</h3>
              </div>
              
              <div className="p-4 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
                    <UserCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 font-medium">Titulaire</p>
                    <p className="font-semibold">{teacher?.name}</p>
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-gray-500">Capacité</span>
                    <span className={fillPercentage > 90 ? 'text-red-600' : 'text-blue-600'}>{Math.round(fillPercentage)}%</span>
                  </div>
                  <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-1000 ${fillPercentage > 90 ? 'bg-red-500' : 'bg-blue-500'}`} 
                      style={{ width: `${fillPercentage}%` }}
                    ></div>
                  </div>
                </div>

                <div className="flex gap-2 pt-2 border-t border-gray-50">
                  <button className="flex-1 text-xs font-bold py-2 bg-gray-50 hover:bg-gray-100 rounded-lg text-gray-600">Emploi du temps</button>
                  <button className="flex-1 text-xs font-bold py-2 bg-gray-50 hover:bg-gray-100 rounded-lg text-gray-600">Liste d'appel</button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-8 bg-white rounded-xl border border-gray-200 p-6">
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
          <GraduationCap className="w-6 h-6 text-blue-600" />
          Corps Enseignant
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {teachers.map(t => (
            <div key={t.id} className="flex items-center gap-3 p-3 border border-gray-100 rounded-xl hover:bg-gray-50 transition-colors">
              <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold">
                {t.name.split(' ').map(n => n[0]).join('')}
              </div>
              <div>
                <p className="font-bold text-sm">{t.name}</p>
                <p className="text-xs text-gray-500">{t.subject}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ClassList;
