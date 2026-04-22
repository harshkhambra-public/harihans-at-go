import React, { useState, useRef, useEffect } from 'react';
import { Camera, MapPin, CheckCircle2, AlertCircle, RefreshCw, Loader2, CameraIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import api from '../../lib/api';

const Attendance: React.FC = () => {
  const [step, setStep] = useState<'IDLE' | 'CAMERA' | 'SUCCESS' | 'ERROR'>('IDLE');
  const [loading, setLoading] = useState(false);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [photo, setPhoto] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Initialize GPS on mount
  useEffect(() => {
    requestLocation();
    return () => stopCamera();
  }, []);

  const requestLocation = () => {
    if (!navigator.geolocation) {
      setStep('ERROR');
      setErrorMessage('Geolocation is not supported by your browser');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      },
      (err) => {
        console.error(err);
        setStep('ERROR');
        setErrorMessage('Location permission denied. GPS is required for verification.');
      },
      { enableHighAccuracy: true }
    );
  };

  const startCamera = async () => {
    setLoading(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setStep('CAMERA');
    } catch (err) {
      console.error(err);
      setStep('ERROR');
      setErrorMessage('Camera access denied. Face ID verification required.');
    } finally {
      setLoading(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
        setPhoto(dataUrl);
        submitAttendance(dataUrl);
      }
    }
  };

  const submitAttendance = async (photoData: string) => {
    if (!location) {
      setStep('ERROR');
      setErrorMessage('Awaiting GPS signal fix. Please wait.');
      return;
    }

    setLoading(true);
    try {
      await api.post('/attendance/mark', {
        latitude: location.lat,
        longitude: location.lng,
        photo: photoData,
        timestamp: new Date().toISOString()
      });
      
      stopCamera();
      setStep('SUCCESS');
      confetti({
        particleCount: 150,
        spread: 100,
        origin: { y: 0.6 },
        colors: ['#2563eb', '#94a3b8', '#0f172a']
      });
    } catch (err) {
      setStep('ERROR');
      setErrorMessage('Network timeout. Please retry verify.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-[400px] mx-auto p-8 pt-12 min-h-screen flex flex-col">
      <AnimatePresence mode="wait">
        {step === 'IDLE' && (
          <motion.div 
            key="idle"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 flex flex-col"
          >
            <div className="mb-10">
               <p className="text-[10px] uppercase tracking-[0.2em] text-slate-400 font-bold mb-1">Status Report</p>
               <h2 className="text-2xl font-bold tracking-tight text-slate-800">Identity Verification</h2>
            </div>
            
            <div className="space-y-4 mb-12 flex-1">
               <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                     <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">GPS_SIGNAL</span>
                     <div className={`px-2 py-0.5 rounded text-[10px] font-bold ${location ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700 animate-pulse'}`}>
                        {location ? 'LOCKED' : 'SEARCHING'}
                     </div>
                  </div>
                  <div className="flex items-center gap-3">
                     <MapPin className={`w-5 h-5 ${location ? 'text-blue-600' : 'text-slate-300'}`} />
                     <span className="text-sm font-mono text-slate-500">
                        {location ? `${location.lat.toFixed(5)}, ${location.lng.toFixed(5)}` : '00.00000, 00.00000'}
                     </span>
                  </div>
               </div>

               <div className="bg-slate-50 border border-slate-100 rounded-3xl p-6 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Time Sync</span>
                  <span className="text-sm font-bold text-slate-800">{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
               </div>
            </div>

            <button
              onClick={startCamera}
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-6 rounded-full font-bold shadow-2xl shadow-blue-200 transition-all active:scale-95 flex items-center justify-center gap-3 disabled:opacity-50"
            >
              <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                 <Camera className="w-5 h-5 text-white" />
              </div>
              <span className="text-sm uppercase tracking-widest">Mark Attendance</span>
            </button>
            <p className="text-center text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-8">Secure Bio-Metric Capture</p>
          </motion.div>
        )}

        {step === 'CAMERA' && (
          <motion.div 
            key="camera"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex-1 flex flex-col space-y-8"
          >
            <div className="camera-preview">
              <video ref={videoRef} autoPlay playsInline />
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_40%,rgba(0,0,0,0.4)_100%)]"></div>
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-56 h-72 border border-blue-500/30 border-dashed rounded-[3rem] pointer-events-none marker-pulse"></div>
            </div>

            <div className="space-y-4">
               <button
                onClick={capturePhoto}
                disabled={loading}
                className="w-full bg-blue-600 text-white py-5 rounded-full font-bold shadow-xl shadow-blue-500/20 transition-all active:scale-95 flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 className="animate-spin" /> : 'Confirm Identity'}
              </button>
              <button
                onClick={() => { stopCamera(); setStep('IDLE'); }}
                className="w-full bg-slate-100 text-slate-500 py-4 rounded-full text-xs font-bold uppercase tracking-widest transition-all active:scale-95"
              >
                Cancel Process
              </button>
            </div>
            <canvas ref={canvasRef} className="hidden" />
          </motion.div>
        )}

        {step === 'SUCCESS' && (
          <motion.div 
            key="success"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex-1 flex flex-col justify-center text-center"
          >
            <div className="w-32 h-32 bg-green-50 text-green-600 rounded-[3rem] border border-green-100 flex items-center justify-center mx-auto mb-10 shadow-sm animate-bounce-slow">
               <CheckCircle2 className="w-12 h-12" />
            </div>
            <h2 className="text-3xl font-bold tracking-tight text-slate-800 mb-4">Verified</h2>
            <p className="text-slate-500 px-6 leading-relaxed mb-12">Your attendance log has been successfully signed and synced to the secure database.</p>
            <button
               onClick={() => setStep('IDLE')}
               className="w-full bg-slate-100 text-slate-700 py-5 rounded-full font-bold uppercase tracking-widest hover:bg-slate-200 transition-all text-xs"
            >
               Finish Session
            </button>
          </motion.div>
        )}

        {step === 'ERROR' && (
          <motion.div 
            key="error"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex-1 flex flex-col justify-center text-center"
          >
            <div className="w-24 h-24 bg-red-50 text-red-600 rounded-[2rem] border border-red-100 flex items-center justify-center mx-auto mb-10">
               <AlertCircle className="w-10 h-10" />
            </div>
            <h2 className="text-2xl font-bold text-slate-800 mb-4">Fail: Sync Error</h2>
            <p className="text-slate-500 font-medium px-4 mb-12">{errorMessage}</p>
            <button
               onClick={() => { setStep('IDLE'); requestLocation(); }}
               className="w-full bg-blue-600 text-white py-5 rounded-full font-bold shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2 text-sm uppercase tracking-widest"
            >
               <RefreshCw className="w-4 h-4" />
               <span>Re-Initialize</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};


export default Attendance;
