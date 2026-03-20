import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate, useLocation } from 'react-router-dom';
import { onAuthStateChanged, signInWithPopup, GoogleAuthProvider, signOut, User } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from './firebase';
import { UserProfile } from './types';
import { 
  LayoutDashboard, 
  BookOpen, 
  MessageSquare, 
  Camera, 
  LogOut, 
  User as UserIcon,
  Trophy,
  History,
  Menu,
  X
} from 'lucide-react';
import { motion } from 'motion/react';

// Components (to be created)
import Dashboard from './components/Dashboard';
import ClassLogs from './components/ClassLogs';
import Techniques from './components/Techniques';
import AIChat from './components/AIChat';
import ImageAnalyzer from './components/ImageAnalyzer';
import Profile from './components/Profile';

const provider = new GoogleAuthProvider();

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        const docRef = doc(db, 'users', u.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setProfile(docSnap.data() as UserProfile);
        } else {
          const newProfile: UserProfile = {
            uid: u.uid,
            displayName: u.displayName || 'Grappler',
            email: u.email || '',
            belt: 'White',
            stripeCount: 0,
            joinDate: new Date().toISOString()
          };
          await setDoc(docRef, newProfile);
          setProfile(newProfile);
        }
      } else {
        setProfile(null);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const login = () => signInWithPopup(auth, provider);
  const logout = () => signOut(auth);

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center p-4 text-white">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full text-center space-y-8"
        >
          <div className="space-y-2">
            <h1 className="text-6xl font-black tracking-tighter text-emerald-500 italic">BJJ TRACKER</h1>
            <p className="text-zinc-400 font-medium">Documenta tu camino hacia el cinturón negro.</p>
          </div>
          
          <div className="bg-zinc-900/50 border border-zinc-800 p-8 rounded-3xl space-y-6 backdrop-blur-sm">
            <div className="flex justify-center">
              <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center">
                <Trophy className="w-10 h-10 text-emerald-500" />
              </div>
            </div>
            <button 
              onClick={login}
              className="w-full bg-white text-black font-bold py-4 rounded-2xl hover:bg-emerald-500 hover:text-white transition-all duration-300 flex items-center justify-center gap-3"
            >
              <img src="https://www.google.com/favicon.ico" className="w-5 h-5" alt="Google" />
              Entrar con Google
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <Router>
      <div className="min-h-screen bg-zinc-950 text-zinc-100 flex overflow-hidden">
        {/* Mobile Sidebar Toggle */}
        <button 
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="lg:hidden fixed top-4 right-4 z-50 p-2 bg-zinc-900 border border-zinc-800 rounded-xl"
        >
          {isSidebarOpen ? <X /> : <Menu />}
        </button>

        {/* Sidebar */}
        <aside className={`
          fixed inset-y-0 left-0 z-40 w-72 bg-zinc-900 border-r border-zinc-800 transform transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0
          ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        `}>
          <div className="h-full flex flex-col p-6">
            <div className="mb-10">
              <h2 className="text-2xl font-black tracking-tighter text-emerald-500 italic">BJJ TRACKER</h2>
            </div>

            <nav className="flex-1 space-y-2">
              <SidebarLink to="/" icon={<LayoutDashboard />} label="Dashboard" onClick={() => setIsSidebarOpen(false)} />
              <SidebarLink to="/classes" icon={<History />} label="Clases" onClick={() => setIsSidebarOpen(false)} />
              <SidebarLink to="/techniques" icon={<BookOpen />} label="Técnicas" onClick={() => setIsSidebarOpen(false)} />
              <SidebarLink to="/ai-chat" icon={<MessageSquare />} label="IA Chat" onClick={() => setIsSidebarOpen(false)} />
              <SidebarLink to="/analyze" icon={<Camera />} label="Analizar Posición" onClick={() => setIsSidebarOpen(false)} />
              <SidebarLink to="/profile" icon={<UserIcon />} label="Perfil" onClick={() => setIsSidebarOpen(false)} />
            </nav>

            <div className="pt-6 border-t border-zinc-800">
              <div className="flex items-center gap-3 mb-6 p-2">
                <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center overflow-hidden">
                  {user.photoURL ? <img src={user.photoURL} alt="" /> : <UserIcon />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold truncate">{profile?.displayName}</p>
                  <p className="text-xs text-zinc-500 truncate">{profile?.belt} Belt</p>
                </div>
              </div>
              <button 
                onClick={logout}
                className="w-full flex items-center gap-3 px-4 py-3 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-xl transition-colors"
              >
                <LogOut className="w-5 h-5" />
                <span className="font-medium">Cerrar Sesión</span>
              </button>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto relative">
          <div className="max-w-5xl mx-auto p-6 lg:p-10">
            <Routes>
              <Route path="/" element={<Dashboard user={user} profile={profile} />} />
              <Route path="/classes" element={<ClassLogs user={user} />} />
              <Route path="/techniques" element={<Techniques user={user} />} />
              <Route path="/ai-chat" element={<AIChat />} />
              <Route path="/analyze" element={<ImageAnalyzer />} />
              <Route path="/profile" element={<Profile user={user} profile={profile} setProfile={setProfile} />} />
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </div>
        </main>
      </div>
    </Router>
  );
}

function SidebarLink({ to, icon, label, onClick }: { to: string, icon: React.ReactNode, label: string, onClick: () => void }) {
  const location = useLocation();
  const isActive = location.pathname === to;

  return (
    <Link 
      to={to} 
      onClick={onClick}
      className={`
        flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all duration-200
        ${isActive 
          ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' 
          : 'text-zinc-400 hover:text-white hover:bg-zinc-800'}
      `}
    >
      <span className="w-5 h-5">{icon}</span>
      <span>{label}</span>
    </Link>
  );
}
