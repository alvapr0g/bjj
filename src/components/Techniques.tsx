import { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import { collection, query, where, orderBy, onSnapshot, addDoc, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../firebase';
import { Technique, Difficulty } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Trash2, BookOpen, Tag, Video, X, ChevronRight, Play } from 'lucide-react';

export default function Techniques({ user }: { user: User }) {
  const [techniques, setTechniques] = useState<Technique[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    category: 'Guard',
    description: '',
    videoUrl: '',
    difficulty: 'Beginner' as Difficulty,
    tags: ''
  });

  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, 'techniques'),
      where('uid', '==', user.uid),
      orderBy('name', 'asc')
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setTechniques(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Technique)));
    });
    return () => unsubscribe();
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'techniques'), {
        ...formData,
        uid: user.uid,
        tags: formData.tags.split(',').map(t => t.trim()).filter(t => t !== '')
      });
      setIsAdding(false);
      setFormData({
        name: '',
        category: 'Guard',
        description: '',
        videoUrl: '',
        difficulty: 'Beginner',
        tags: ''
      });
    } catch (err) {
      console.error(err);
    }
  };

  const deleteTechnique = async (id: string) => {
    if (confirm('¿Estás seguro de eliminar esta técnica?')) {
      await deleteDoc(doc(db, 'techniques', id));
    }
  };

  return (
    <div className="space-y-8">
      <header className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-4xl font-black tracking-tight">Biblioteca de Técnicas</h1>
          <p className="text-zinc-500">Tu arsenal personal de Jiu Jitsu.</p>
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
              <h2 className="text-xl font-bold">Nueva Técnica</h2>
              <button onClick={() => setIsAdding(false)} className="text-zinc-500 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-500">Nombre</label>
                <input 
                  type="text" 
                  required
                  placeholder="Ej: Triangle Choke"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl p-3 focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-500">Categoría</label>
                <select 
                  required
                  value={formData.category}
                  onChange={e => setFormData({ ...formData, category: e.target.value })}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl p-3 focus:outline-none focus:border-emerald-500"
                >
                  <option value="Guard">Guard</option>
                  <option value="Passing">Passing</option>
                  <option value="Submission">Submission</option>
                  <option value="Takedown">Takedown</option>
                  <option value="Escape">Escape</option>
                  <option value="Sweep">Sweep</option>
                </select>
              </div>
              <div className="space-y-2 md:col-span-2">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-500">Descripción</label>
                <textarea 
                  required
                  placeholder="Pasos clave para ejecutar la técnica..."
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl p-3 h-24 focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-500">URL Video (Opcional)</label>
                <input 
                  type="url" 
                  placeholder="https://youtube.com/..."
                  value={formData.videoUrl}
                  onChange={e => setFormData({ ...formData, videoUrl: e.target.value })}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl p-3 focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-500">Dificultad</label>
                <select 
                  required
                  value={formData.difficulty}
                  onChange={e => setFormData({ ...formData, difficulty: e.target.value as Difficulty })}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl p-3 focus:outline-none focus:border-emerald-500"
                >
                  <option value="Beginner">Principiante</option>
                  <option value="Intermediate">Intermedio</option>
                  <option value="Advanced">Avanzado</option>
                </select>
              </div>
              <div className="space-y-2 md:col-span-2">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-500">Etiquetas (separadas por coma)</label>
                <input 
                  type="text" 
                  placeholder="ej: gi, nogi, closed guard"
                  value={formData.tags}
                  onChange={e => setFormData({ ...formData, tags: e.target.value })}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl p-3 focus:outline-none focus:border-emerald-500"
                />
              </div>
              <button 
                type="submit"
                className="md:col-span-2 bg-emerald-500 text-white font-bold py-4 rounded-2xl hover:bg-emerald-600 transition-colors shadow-lg shadow-emerald-500/20"
              >
                Guardar Técnica
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {techniques.map((tech, i) => (
          <motion.div 
            key={tech.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.05 }}
            className="group bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden hover:border-emerald-500/30 transition-all flex flex-col"
          >
            <div className="p-6 flex-1 space-y-4">
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <span className="text-[10px] font-black uppercase tracking-widest text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded-full">
                    {tech.category}
                  </span>
                  <h3 className="text-xl font-bold">{tech.name}</h3>
                </div>
                <button 
                  onClick={() => deleteTechnique(tech.id!)}
                  className="opacity-0 group-hover:opacity-100 p-2 text-zinc-600 hover:text-red-500 transition-all"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>

              <p className="text-zinc-400 text-sm line-clamp-3">{tech.description}</p>

              <div className="flex flex-wrap gap-2">
                {tech.tags.map(tag => (
                  <span key={tag} className="text-[10px] font-bold text-zinc-500 bg-zinc-800 px-2 py-1 rounded-lg">
                    #{tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="bg-zinc-800/50 p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${
                  tech.difficulty === 'Beginner' ? 'bg-emerald-500' :
                  tech.difficulty === 'Intermediate' ? 'bg-blue-500' : 'bg-red-500'
                }`} />
                <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider">{tech.difficulty}</span>
              </div>
              {tech.videoUrl && (
                <a 
                  href={tech.videoUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-xs font-bold text-emerald-500 hover:text-emerald-400 transition-colors"
                >
                  <Play className="w-3 h-3 fill-current" />
                  VER VIDEO
                </a>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
