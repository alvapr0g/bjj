import { useState } from 'react';
import { User } from 'firebase/auth';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { UserProfile, Belt } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { User as UserIcon, Mail, Calendar, Trophy, Save, CheckCircle2, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export default function Profile({ user, profile, setProfile }: { user: User, profile: UserProfile | null, setProfile: (p: UserProfile) => void }) {
  const [isSaving, setIsSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState({
    displayName: profile?.displayName || '',
    belt: profile?.belt || 'White' as Belt,
    stripeCount: profile?.stripeCount || 0
  });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSuccess(false);

    try {
      const docRef = doc(db, 'users', user.uid);
      await updateDoc(docRef, formData);
      setProfile({ ...profile!, ...formData });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-10">
      <header className="space-y-1">
        <h1 className="text-4xl font-black tracking-tight">Tu Perfil</h1>
        <p className="text-zinc-500">Gestiona tu información y tu rango actual.</p>
      </header>

      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 space-y-8">
        <div className="flex items-center gap-6">
          <div className="w-24 h-24 rounded-3xl bg-zinc-800 flex items-center justify-center overflow-hidden border-2 border-emerald-500/20">
            {user.photoURL ? <img src={user.photoURL} alt="" /> : <UserIcon className="w-10 h-10 text-zinc-500" />}
          </div>
          <div className="space-y-1">
            <h2 className="text-2xl font-bold">{profile?.displayName}</h2>
            <div className="flex items-center gap-2 text-zinc-500 text-sm">
              <Mail className="w-4 h-4" />
              {user.email}
            </div>
            <div className="flex items-center gap-2 text-zinc-500 text-sm">
              <Calendar className="w-4 h-4" />
              Miembro desde {profile?.joinDate ? format(new Date(profile.joinDate), 'MMMM yyyy', { locale: es }) : 'N/A'}
            </div>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-6 pt-6 border-t border-zinc-800">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-500">Nombre Público</label>
              <input 
                type="text" 
                required
                value={formData.displayName}
                onChange={e => setFormData({ ...formData, displayName: e.target.value })}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-xl p-3 focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-500">Cinturón Actual</label>
              <select 
                required
                value={formData.belt}
                onChange={e => setFormData({ ...formData, belt: e.target.value as Belt })}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-xl p-3 focus:outline-none focus:border-emerald-500"
              >
                <option value="White">Blanco</option>
                <option value="Blue">Azul</option>
                <option value="Purple">Morado</option>
                <option value="Brown">Marrón</option>
                <option value="Black">Negro</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-500">Grados (Stripes)</label>
              <div className="flex gap-2">
                {[0, 1, 2, 3, 4].map(count => (
                  <button
                    key={count}
                    type="button"
                    onClick={() => setFormData({ ...formData, stripeCount: count })}
                    className={`
                      flex-1 py-3 rounded-xl font-bold transition-all
                      ${formData.stripeCount === count 
                        ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' 
                        : 'bg-zinc-800 text-zinc-500 hover:bg-zinc-700'}
                    `}
                  >
                    {count}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-4 flex items-center justify-between">
            <button 
              type="submit"
              disabled={isSaving}
              className="bg-white text-black font-bold px-8 py-4 rounded-2xl hover:bg-emerald-500 hover:text-white transition-all flex items-center gap-2 disabled:opacity-50"
            >
              {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
              Guardar Cambios
            </button>

            <AnimatePresence>
              {success && (
                <motion.div 
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="flex items-center gap-2 text-emerald-500 font-bold"
                >
                  <CheckCircle2 className="w-5 h-5" />
                  ¡Perfil actualizado!
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </form>
      </div>

      {/* Belt Visualization */}
      <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-3xl space-y-6">
        <h3 className="text-xl font-bold flex items-center gap-2">
          <Trophy className="w-5 h-5 text-amber-500" />
          Tu Rango
        </h3>
        <div className="relative h-16 w-full rounded-xl overflow-hidden flex">
          <div className={`h-full flex-1 ${
            formData.belt === 'White' ? 'bg-white' :
            formData.belt === 'Blue' ? 'bg-blue-600' :
            formData.belt === 'Purple' ? 'bg-purple-700' :
            formData.belt === 'Brown' ? 'bg-amber-900' : 'bg-zinc-950'
          }`} />
          <div className="h-full w-24 bg-zinc-950 flex items-center justify-center gap-1 px-2">
            {[...Array(formData.stripeCount)].map((_, i) => (
              <div key={i} className="h-10 w-2 bg-white rounded-sm" />
            ))}
          </div>
        </div>
        <p className="text-center text-sm text-zinc-500 font-medium">
          {formData.belt} Belt · {formData.stripeCount} Stripes
        </p>
      </div>
    </div>
  );
}
