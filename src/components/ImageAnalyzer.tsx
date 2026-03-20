import { useState, useRef } from 'react';
import { analyzeBJJImage } from '../services/geminiService';
import { motion, AnimatePresence } from 'motion/react';
import { Camera, Upload, Loader2, Sparkles, CheckCircle2, AlertCircle, X } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

export default function ImageAnalyzer() {
  const [image, setImage] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        setAnalysis(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!image) return;
    setLoading(true);
    setError(null);

    try {
      const base64Data = image.split(',')[1];
      const mimeType = image.split(';')[0].split(':')[1];
      const result = await analyzeBJJImage(base64Data, mimeType, "Analiza esta imagen de Jiu Jitsu Brasileño. Si es una posición, identifica los puntos clave de control y posibles ataques o defensas. Si es una nota, resume los puntos técnicos más importantes.");
      setAnalysis(result);
    } catch (err) {
      console.error(err);
      setError('Error al analizar la imagen. Inténtalo de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setImage(null);
    setAnalysis(null);
    setError(null);
  };

  return (
    <div className="space-y-10">
      <header className="space-y-1">
        <h1 className="text-4xl font-black tracking-tight flex items-center gap-3">
          <Camera className="w-8 h-8 text-emerald-500" />
          Análisis de Posición
        </h1>
        <p className="text-zinc-500">Sube una foto de una posición o tus notas para recibir feedback de la IA.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Upload Area */}
        <div className="space-y-6">
          <div className={`
            relative aspect-square rounded-3xl border-2 border-dashed transition-all overflow-hidden flex flex-col items-center justify-center p-4
            ${image ? 'border-emerald-500 bg-emerald-500/5' : 'border-zinc-800 bg-zinc-900/50 hover:border-zinc-700'}
          `}>
            {image ? (
              <>
                <img src={image} alt="Preview" className="w-full h-full object-cover rounded-2xl" />
                <button 
                  onClick={reset}
                  className="absolute top-4 right-4 p-2 bg-black/50 backdrop-blur-md text-white rounded-full hover:bg-red-500 transition-all"
                >
                  <X className="w-5 h-5" />
                </button>
              </>
            ) : (
              <div className="text-center space-y-4">
                <div className="w-20 h-20 bg-zinc-800 rounded-full flex items-center justify-center mx-auto">
                  <Upload className="w-10 h-10 text-zinc-500" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-bold">Haz clic para subir o arrastra una imagen</p>
                  <p className="text-xs text-zinc-500">PNG, JPG hasta 10MB</p>
                </div>
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="bg-zinc-800 text-white px-6 py-2 rounded-xl font-bold hover:bg-zinc-700 transition-all"
                >
                  Seleccionar Archivo
                </button>
              </div>
            )}
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              accept="image/*" 
              className="hidden" 
            />
          </div>

          <button 
            onClick={handleAnalyze}
            disabled={!image || loading}
            className="w-full bg-emerald-500 text-white font-bold py-4 rounded-2xl hover:bg-emerald-600 disabled:opacity-50 transition-all flex items-center justify-center gap-3 shadow-lg shadow-emerald-500/20"
          >
            {loading ? (
              <>
                <Loader2 className="w-6 h-6 animate-spin" />
                Analizando...
              </>
            ) : (
              <>
                <Sparkles className="w-6 h-6" />
                Analizar con IA
              </>
            )}
          </button>
        </div>

        {/* Analysis Result */}
        <div className="space-y-6">
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 min-h-[400px] relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-emerald-500/20" />
            
            <AnimatePresence mode="wait">
              {analysis ? (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-6"
                >
                  <div className="flex items-center gap-2 text-emerald-500">
                    <CheckCircle2 className="w-6 h-6" />
                    <h2 className="text-xl font-bold">Análisis Completado</h2>
                  </div>
                  <div className="markdown-body prose prose-invert prose-sm max-w-none leading-relaxed">
                    <ReactMarkdown>{analysis}</ReactMarkdown>
                  </div>
                </motion.div>
              ) : loading ? (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="h-full flex flex-col items-center justify-center text-center space-y-4"
                >
                  <Loader2 className="w-12 h-12 text-emerald-500 animate-spin" />
                  <div className="space-y-1">
                    <p className="font-bold">El Sensei está analizando la posición</p>
                    <p className="text-xs text-zinc-500">Esto puede tardar unos segundos...</p>
                  </div>
                </motion.div>
              ) : error ? (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="h-full flex flex-col items-center justify-center text-center space-y-4 text-red-500"
                >
                  <AlertCircle className="w-12 h-12" />
                  <p className="font-bold">{error}</p>
                </motion.div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-4 text-zinc-600">
                  <Sparkles className="w-12 h-12" />
                  <p className="font-bold">Sube una imagen para ver el análisis detallado aquí.</p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
