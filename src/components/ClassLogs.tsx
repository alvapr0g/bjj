import { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import { collection, query, where, orderBy, onSnapshot, addDoc, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../firebase';
import { ClassLog } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Trash2, Calendar, Clock, Zap, FileText, X } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export default function ClassLogs({ user }: { user: User }) {
  const [classes, setClasses] = useState<ClassLog[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    techniqueName: '',
    description: '',
    intensity: 5,
    duration: 60,
    notes: ''
  });

  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, 'classes'),
      where('uid', '==', user.uid),
      orderBy('date', 'desc')
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setClasses(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ClassLog)));
    });
    return () => unsubscribe();
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'classes'), {
        ...formData,
        uid: user.uid,
        date: new Date(formData.date).toISOString()
      });
      setIsAdding(false);
      setFormData({
        date: new Date().toISOString().split('T')[0],
        techniqueName: '',
        description: '',
        intensity: 5,
        duration: 60,
        notes: ''
      });
    } catch (err) {
      console.error(err);
    }
  };

  const deleteClass = async (id: string) => {
    if (confirm('¿Estás seguro de eliminar este registro?')) {
      await deleteDoc(doc(db, 'classes', id));
    }
  };

  return (
    <div className="space-y-8">
      <header className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-4xl font-black tracking-tight">Registro de Clases</h1>
          <p className="text-zinc-500">Documenta cada sesión y técnica aprendida.</p>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="bg-emerald-500 text-white p-3 rounded-2xl shadow-lg shadow-emerald-500/20 hover:scale-105 transition-transform"
        >
          <Plus className="w-6 h-6" />
        </button>
      </header>

      <AnimatePresence>
        {isAdding && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-zinc-900 border border-zinc-800 p-8 rounded-3xl space-y-6 relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 w-full h-1 bg-emerald-500" />
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">Nueva Sesión</h2>
              <button onClick={() => setIsAdding(false)} className="text-zinc-500 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-500">Fecha</label>
                <input 
                  type="date" 
                  required
                  value={formData.date}
                  onChange={e => setFormData({ ...formData, date: e.target.value })}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl p-3 focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-500">Técnica Principal</label>
                <input 
                  type="text" 
                  required
                  placeholder="Ej: De la Riva Guard"
                  value={formData.techniqueName}
                  onChange={e => setFormData({ ...formData, techniqueName: e.target.value })}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl p-3 focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-500">Descripción</label>
                <textarea 
                  required
                  placeholder="¿Qué aprendiste hoy?"
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl p-3 h-24 focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-500">Intensidad (1-10)</label>
                <input 
                  type="range" 
                  min="1" max="10"
                  value={formData.intensity}
                  onChange={e => setFormData({ ...formData, intensity: parseInt(e.target.value) })}
                  className="w-full h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                />
                <div className="flex justify-between text-[10px] text-zinc-500 font-bold">
                  <span>SUAVE</span>
                  <span>{formData.intensity}</span>
                  <span>GUERRA</span>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-500">Duración (min)</label>
                <input 
                  type="number" 
                  required
                  value={formData.duration}
                  onChange={e => setFormData({ ...formData, duration: parseInt(e.target.value) })}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl p-3 focus:outline-none focus:border-emerald-500"
                />
              </div>
              <button 
                type="submit"
                className="md:col-span-2 bg-emerald-500 text-white font-bold py-4 rounded-2xl hover:bg-emerald-600 transition-colors shadow-lg shadow-emerald-500/20"
              >
                Guardar Sesión
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-4">
        {classes.map((cls, i) => (
          <motion.div 
            key={cls.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="group bg-zinc-900 border border-zinc-800 p-6 rounded-3xl hover:border-emerald-500/30 transition-all"
          >
            <div className="flex flex-col md:flex-row gap-6">
              <div className="flex flex-col items-center justify-center min-w-[80px] p-4 bg-zinc-800/50 rounded-2xl">
                <span className="text-2xl font-black text-emerald-500">{format(new Date(cls.date), 'dd')}</span>
                <span className="text-xs font-bold uppercase text-zinc-500">{format(new Date(cls.date), 'MMM', { locale: es })}</span>
              </div>
              
              <div className="flex-1 space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-xl font-bold">{cls.techniqueName}</h3>
                    <div className="flex flex-wrap gap-4 mt-2">
                      <span className="flex items-center gap-1 text-xs text-zinc-500 font-medium">
                        <Clock className="w-3 h-3" /> {cls.duration} min
                      </span>
                      <span className="flex items-center gap-1 text-xs text-zinc-500 font-medium">
                        <Zap className="w-3 h-3" /> Intensidad: {cls.intensity}/10
                      </span>
                    </div>
                  </div>
                  <button 
                    onClick={() => deleteClass(cls.id!)}
                    className="opacity-0 group-hover:opacity-100 p-2 text-zinc-600 hover:text-red-500 transition-all"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
                
                <p className="text-zinc-400 text-sm leading-relaxed">{cls.description}</p>
                
                {cls.notes && (
                  <div className="bg-zinc-950 p-4 rounded-xl border-l-2 border-emerald-500">
                    <p className="text-xs text-zinc-500 italic">"{cls.notes}"</p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
