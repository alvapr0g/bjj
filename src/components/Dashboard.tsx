import { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import { collection, query, where, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { UserProfile, ClassLog, Technique } from '../types';
import { motion } from 'motion/react';
import { Trophy, History, BookOpen, TrendingUp, Calendar } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export default function Dashboard({ user, profile }: { user: User, profile: UserProfile | null }) {
  const [recentClasses, setRecentClasses] = useState<ClassLog[]>([]);
  const [stats, setStats] = useState({ totalClasses: 0, totalTechniques: 0 });

  useEffect(() => {
    if (!user) return;

    const qClasses = query(
      collection(db, 'classes'),
      where('uid', '==', user.uid),
      orderBy('date', 'desc'),
      limit(5)
    );

    const unsubscribeClasses = onSnapshot(qClasses, (snapshot) => {
      setRecentClasses(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ClassLog)));
      setStats(prev => ({ ...prev, totalClasses: snapshot.size }));
    });

    const qTechniques = query(
      collection(db, 'techniques'),
      where('uid', '==', user.uid)
    );

    const unsubscribeTechniques = onSnapshot(qTechniques, (snapshot) => {
      setStats(prev => ({ ...prev, totalTechniques: snapshot.size }));
    });

    return () => {
      unsubscribeClasses();
      unsubscribeTechniques();
    };
  }, [user]);

  return (
    <div className="space-y-10">
      <header className="space-y-1">
        <h1 className="text-4xl font-black tracking-tight">Hola, {profile?.displayName}</h1>
        <p className="text-zinc-500">Aquí tienes un resumen de tu progreso en el tatami.</p>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard 
          icon={<History className="text-emerald-500" />} 
          label="Clases Totales" 
          value={stats.totalClasses.toString()} 
          color="emerald"
        />
        <StatCard 
          icon={<BookOpen className="text-blue-500" />} 
          label="Técnicas Aprendidas" 
          value={stats.totalTechniques.toString()} 
          color="blue"
        />
        <StatCard 
          icon={<Trophy className="text-amber-500" />} 
          label="Cinturón" 
          value={profile?.belt || 'White'} 
          subValue={`${profile?.stripeCount || 0} Grados`}
          color="amber"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Recent Activity */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Calendar className="w-5 h-5 text-emerald-500" />
              Actividad Reciente
            </h2>
          </div>

          <div className="space-y-4">
            {recentClasses.length > 0 ? (
              recentClasses.map((cls, i) => (
                <motion.div 
                  key={cls.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="bg-zinc-900 border border-zinc-800 p-5 rounded-2xl flex gap-4"
                >
                  <div className="w-12 h-12 rounded-xl bg-zinc-800 flex flex-col items-center justify-center text-xs font-bold">
                    <span className="text-emerald-500">{format(new Date(cls.date), 'dd')}</span>
                    <span className="text-zinc-500 uppercase">{format(new Date(cls.date), 'MMM', { locale: es })}</span>
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold">{cls.techniqueName}</h3>
                    <p className="text-sm text-zinc-500 line-clamp-1">{cls.description}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-mono text-zinc-600">{cls.duration} min</span>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="bg-zinc-900/50 border border-dashed border-zinc-800 p-10 rounded-3xl text-center">
                <p className="text-zinc-500">No hay clases registradas aún.</p>
              </div>
            )}
          </div>
        </section>

        {/* Progress Chart Placeholder / Motivation */}
        <section className="bg-emerald-500/5 border border-emerald-500/10 p-8 rounded-3xl flex flex-col justify-center space-y-6">
          <div className="w-16 h-16 bg-emerald-500/20 rounded-2xl flex items-center justify-center">
            <TrendingUp className="w-8 h-8 text-emerald-500" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold italic tracking-tight">"El cinturón negro es un cinturón blanco que nunca se rindió."</h2>
            <p className="text-zinc-400">Sigue entrenando con constancia. Cada repetición cuenta.</p>
          </div>
          <div className="pt-4">
            <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: '65%' }}
                className="h-full bg-emerald-500"
              />
            </div>
            <p className="text-xs text-zinc-500 mt-2">65% del camino hacia tu próximo grado</p>
          </div>
        </section>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, subValue, color }: { icon: React.ReactNode, label: string, value: string, subValue?: string, color: string }) {
  return (
    <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-3xl space-y-4">
      <div className="flex items-center justify-between">
        <div className="p-2 bg-zinc-800 rounded-xl">{icon}</div>
      </div>
      <div>
        <p className="text-sm text-zinc-500 font-medium">{label}</p>
        <div className="flex items-baseline gap-2">
          <h3 className="text-3xl font-black tracking-tight">{value}</h3>
          {subValue && <span className="text-xs text-zinc-500">{subValue}</span>}
        </div>
      </div>
    </div>
  );
}
