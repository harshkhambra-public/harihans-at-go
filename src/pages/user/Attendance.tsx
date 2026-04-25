import React, { useState, useRef, useEffect } from 'react';
import { Camera, MapPin, CheckCircle2, AlertCircle, RefreshCw, Loader2, CameraIcon, LogOut } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import api from '../../lib/api';

const Attendance: React.FC = () => {
  const [step, setStep] = useState<'IDLE' | 'CAMERA' | 'SUCCESS' | 'ERROR'>('IDLE');
  const [punchType, setPunchType] = useState<'IN' | 'OUT' | null>(null);
  const [loading, setLoading] = useState(false);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locationName, setLocationName] = useState<string | null>(null);
  const [photo, setPhoto] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Initialize GPS on mount
  useEffect(() => {
    requestLocation();
    if ('Notification' in window && Notification.permission === 'default') {
       Notification.requestPermission();
    }
    return () => stopCamera();
  }, []);

  const requestLocation = () => {
    if (!navigator.geolocation) {
      setStep('ERROR');
      setErrorMessage('Geolocation is not supported by your browser');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setLocation(coords);
        try {
           const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${coords.lat}&lon=${coords.lng}&zoom=18&addressdetails=1`, {
              signal: AbortSignal.timeout(10000) // 10 second timeout for mobile network stability
           });
           const data = await res.json();
           const addr = data.address;
           const area = addr.neighbourhood || addr.suburb || addr.subdistrict || addr.road || addr.village || 'Sector Node';
           const city = addr.city || addr.town || addr.county || 'Core Region';
           setLocationName(`${area}, ${city}`);
        } catch (e) {
           setLocationName('Local Node Detected'); 
        }
      },
      (err) => {
        console.error(err);
        setStep('ERROR');
        setErrorMessage('Location permission denied. GPS is required for verification.');
      },
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 }
    );
  };

  const startCamera = async (type: 'IN' | 'OUT') => {
    setLoading(true);
    setErrorMessage('');
    
    // Stop any existing stream before starting a new one
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Camera not supported in this browser. Use Chrome/Safari on mobile.');
      }
      
      const constraints = {
        video: { 
          facingMode: 'user',
          width: { ideal: 1280 },
          height: { ideal: 720 }
        },
        audio: false,
      };

      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia(constraints);
      } catch (e) {
        console.warn("User facing camera failed, trying generic camera...", e);
        stream = await navigator.mediaDevices.getUserMedia({ video: true });
      }

      streamRef.current = stream;
      setPunchType(type);
      setStep('CAMERA');
    } catch (err) {
      console.error("Camera Access Error:", err);
      setStep('ERROR');
      if (err instanceof Error) {
        if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
          setErrorMessage('Permission denied. Please allow camera access in site settings.');
        } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
          setErrorMessage('No camera found on this device.');
        } else {
          setErrorMessage(`Camera Error: ${err.message}`);
        }
      } else {
        setErrorMessage('Failed to connect to camera.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    let timeoutId: ReturnType<typeof setTimeout>;
    
    if (step === 'CAMERA' && streamRef.current) {
      // Use a recursive check to ensure videoRef is available after motion animations start
      const attachStream = () => {
        if (!active) return;
        
        if (videoRef.current && streamRef.current) {
          const video = videoRef.current;
          
          // Re-attach stream
          if (video.srcObject !== streamRef.current) {
            video.srcObject = streamRef.current;
          }
          
          video.play().catch(e => {
            console.warn("Autoplay interrupted, retrying...", e);
            if (active) timeoutId = setTimeout(attachStream, 500);
          });
        } else if (active) {
          // If video element isn't in DOM yet, wait 100ms
          timeoutId = setTimeout(attachStream, 100);
        }
      };

      attachStream();
    }
    
    return () => {
      active = false;
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [step]);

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
      
      // Target smaller resolution for compression
      const targetWidth = 640;
      const targetHeight = (video.videoHeight / video.videoWidth) * targetWidth;
      
      canvas.width = targetWidth;
      canvas.height = targetHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        // Iterative compression to stay under 100kb
        let quality = 0.7;
        let dataUrl = canvas.toDataURL('image/jpeg', quality);
        
        // Check size (base64 string size * 0.75 is approx binary size)
        while (dataUrl.length * 0.75 > 102400 && quality > 0.1) {
          quality -= 0.1;
          dataUrl = canvas.toDataURL('image/jpeg', quality);
        }
        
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
      const now = new Date();
      const currentHour = now.getHours();
      const timestamp = now.toISOString();
      const dateStr = timestamp.split('T')[0];
      const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      // Status Logic
      let attendanceStatus = 'On-Time';
      if (punchType === 'IN') {
        if (currentHour < 9) {
          attendanceStatus = 'On-Time';
        } else if (currentHour >= 9 && currentHour < 14) {
          attendanceStatus = 'Late';
        } else {
          attendanceStatus = 'Half Day';
        }
      } else {
        // Punch OUT logic as requested
        if (currentHour < 14) {
          attendanceStatus = 'Early Exit';
        } else if (currentHour < 18) {
          attendanceStatus = 'Half Day';
        } else {
          attendanceStatus = 'Full Day';
        }
      }

      const newRecord = {
        id: Date.now(),
        date: dateStr,
        time: timeStr,
        type: punchType,
        status: attendanceStatus,
        location: locationName || 'Unknown Site',
        selfie: photoData,
        lat: location.lat,
        lng: location.lng,
        security: Intl.DateTimeFormat().resolvedOptions().timeZone !== 'Asia/Kolkata' ? 'LOCAL_BYPASS_DETECTED' : 'TRUSTED'
      };

      // Persistence
      const existingHistory = JSON.parse(localStorage.getItem('attendance_history') || '[]');
      localStorage.setItem('attendance_history', JSON.stringify([newRecord, ...existingHistory]));

      // Mock API call
      await api.post('/attendance/mark', newRecord);
      
      stopCamera();
      setStep('SUCCESS');
      confetti({
        particleCount: 150,
        spread: 100,
        origin: { y: 0.6 },
        colors: ['#2563eb', '#94a3b8', '#0f172a']
      });
      
      // Mock Notification
      if ('Notification' in window && Notification.permission === 'granted') {
         new Notification(`Attendance Marked: ${punchType === 'IN' ? 'Punched In' : 'Punched Out'}`, {
            body: `Verified at ${locationName || 'current location'}`,
            icon: '/favicon.ico'
         });
      }
    } catch (err) {
      setStep('ERROR');
      setErrorMessage('Network timeout. Please retry verify.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-[400px] mx-auto p-8 pt-12 min-h-screen flex flex-col pb-24">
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
               <h2 className="text-2xl font-bold tracking-tight text-slate-800">Node Authentication</h2>
            </div>
            
            <div className="space-y-4 mb-12 flex-1">
               <div className="bg-white border border-slate-100 rounded-[2.5rem] p-7 shadow-sm group hover:border-blue-600/20 transition-all duration-500">
                  <div className="flex items-center justify-between mb-6">
                     <span className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] px-1 italic">GPS_SYNC_ACTIVE</span>
                     <div className={`px-3 py-1 rounded-full text-[9px] font-black tracking-widest border transition-all ${location ? 'bg-green-50 text-green-600 border-green-100' : 'bg-amber-50 text-amber-600 border-amber-100 animate-pulse'}`}>
                        {location ? 'SECURE' : 'DETECTING'}
                     </div>
                  </div>
                  
                  <div className="flex flex-col gap-4 mb-8">
                     <div className="flex items-start gap-4">
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${location ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' : 'bg-slate-50 text-slate-300'}`}>
                           <MapPin className="w-6 h-6" />
                        </div>
                        <div className="flex-1 min-w-0">
                           <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Current Sector</p>
                           <h3 className="text-sm font-black text-slate-800 leading-tight">
                              {locationName || 'Pinpointing Address...'}
                           </h3>
                        </div>
                     </div>
                     
                     <div className="flex items-center gap-2 ml-16">
                        <span className="text-[10px] font-black text-slate-500 font-mono bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200/50 shadow-inner">
                           {location ? `${location.lat.toFixed(6)}, ${location.lng.toFixed(6)}` : 'SCANNING_NODE...'}
                        </span>
                     </div>
                  </div>
                  
                  {location && (
                    <motion.a 
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      href={`https://www.google.com/maps?q=${location.lat},${location.lng}`} 
                      target="_blank" 
                      rel="noreferrer"
                      className="w-full h-14 bg-slate-900 border border-slate-800 rounded-2xl flex items-center justify-center gap-3 text-white transition-all hover:bg-black group/map px-6"
                    >
                       <span className="text-[10px] font-black uppercase tracking-[0.2em]">Open Area Maps</span>
                       <RefreshCw className="w-4 h-4 text-slate-500 group-hover/map:rotate-180 transition-transform duration-700" />
                    </motion.a>
                  )}
               </div>

               <div className="bg-slate-50 border border-slate-100 rounded-3xl p-6 flex items-center justify-between">
                  <div className="flex flex-col">
                     <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Local Phase</span>
                     <span className="text-xs text-slate-400 font-bold uppercase">Enterprise UTC+5:30</span>
                  </div>
                  <span className="text-2xl font-bold text-slate-800">{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
               </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
               <motion.button
                 whileHover={{ y: -4 }}
                 whileTap={{ scale: 0.94 }}
                 onClick={() => startCamera('IN')}
                 disabled={loading}
                 className="bg-blue-600 active:bg-blue-700 text-white p-6 py-10 rounded-[2.5rem] font-bold shadow-2xl shadow-blue-500/10 transition-all flex flex-col items-center justify-center gap-4 disabled:opacity-50"
               >
                 <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center shadow-lg backdrop-blur-sm">
                    <Camera className="w-7 h-7 text-white" />
                 </div>
                 <span className="text-[11px] font-black uppercase tracking-[0.2em] leading-none mb-1">Punch In</span>
               </motion.button>

               <motion.button
                 whileHover={{ y: -4 }}
                 whileTap={{ scale: 0.94 }}
                 onClick={() => startCamera('OUT')}
                 disabled={loading}
                 className="bg-slate-900 active:bg-black text-white p-6 py-10 rounded-[2.5rem] font-bold shadow-2xl shadow-slate-900/10 transition-all flex flex-col items-center justify-center gap-4 disabled:opacity-50"
               >
                 <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center shadow-lg backdrop-blur-sm">
                    <LogOut className="w-7 h-7 text-white rotate-180" />
                 </div>
                 <span className="text-[11px] font-black uppercase tracking-[0.2em] leading-none mb-1">Punch Out</span>
               </motion.button>
            </div>
            
            <p className="text-center text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-12 bg-white p-3 rounded-2xl shadow-sm border border-slate-50 mx-8">Verified 1-Click Verification Active</p>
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
            <div className="camera-preview-container relative border-[8px] border-slate-900 rounded-[3.5rem] shadow-2xl overflow-hidden aspect-[9/16] bg-black">
              <video 
                ref={videoRef} 
                autoPlay 
                playsInline 
                muted 
                onLoadedMetadata={() => {
                  videoRef.current?.play().catch(e => console.error("Metadata play failed:", e));
                }}
                onCanPlay={() => {
                  videoRef.current?.play().catch(e => console.error("CanPlay play failed:", e));
                }}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_40%,rgba(0,0,0,0.6)_100%)]"></div>
              
              {/* Scan Overlay */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="w-64 h-80 border-2 border-blue-500/40 border-dashed rounded-[3rem] relative">
                  <div className="absolute inset-0 bg-blue-500/5 rounded-[3rem] animate-pulse"></div>
                  <motion.div 
                    initial={{ top: '0%' }}
                    animate={{ top: '100%' }}
                    transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
                    className="absolute left-0 right-0 h-[2px] bg-blue-400 shadow-[0_0_15px_#60a5fa] z-10"
                  />
                </div>
              </div>

              {/* Centered Pulse Marker */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-blue-500 rounded-full shadow-[0_0_20px_#3b82f6] z-20">
                <div className="absolute inset-0 bg-blue-500 rounded-full animate-ping opacity-75"></div>
              </div>
            </div>

            <div className="space-y-4">
               <motion.button
                 whileTap={{ scale: 0.96 }}
                 onClick={capturePhoto}
                 disabled={loading}
                 className="w-full bg-blue-600 text-white py-6 rounded-3xl font-black uppercase tracking-[0.2em] shadow-xl shadow-blue-500/20 transition-all active:bg-blue-700 flex items-center justify-center gap-3 text-xs"
               >
                 {loading ? <Loader2 className="animate-spin w-5 h-5" /> : (
                   <>
                     <CameraIcon className="w-5 h-5" />
                     <span>Verify Identity</span>
                   </>
                 )}
               </motion.button>
               <motion.button
                 whileTap={{ scale: 0.98 }}
                 onClick={() => { stopCamera(); setStep('IDLE'); }}
                 className="w-full bg-white border border-slate-200 text-slate-400 py-5 rounded-3xl text-[10px] font-black uppercase tracking-[0.2em] transition-all active:bg-slate-50"
               >
                 Abort Session
               </motion.button>
            </div>
            <canvas ref={canvasRef} className="hidden" />
          </motion.div>
        )}

        {step === 'SUCCESS' && (
          <motion.div 
            key="success"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex-1 flex flex-col justify-center text-center py-10"
          >
            <div className="relative mx-auto mb-12">
              <div className="w-24 h-24 bg-green-500 text-white rounded-[2.5rem] flex items-center justify-center mx-auto shadow-xl shadow-green-500/20 relative z-10">
                 <CheckCircle2 className="w-10 h-10" />
              </div>
              <div className="absolute inset-0 bg-green-500 rounded-[2.5rem] animate-ping opacity-20"></div>
            </div>
            
            <h2 className="text-3xl font-black tracking-tight text-slate-800 mb-2">Verified</h2>
            <div className="flex items-center justify-center gap-2 mb-6">
              <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-[10px] font-black uppercase tracking-widest border border-slate-200">
                {punchType === 'IN' ? 'PUNCH_IN' : 'PUNCH_OUT'}
              </span>
              <span className="px-3 py-1 bg-green-50 text-green-600 rounded-full text-[10px] font-black uppercase tracking-widest border border-green-200">
                Success
              </span>
            </div>

            <div className="bg-slate-50 border border-slate-100 rounded-[2rem] p-6 mb-12">
               <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.15em] mb-3">Submission Node Verified</p>
               <div className="flex items-center gap-4 text-left">
                  <div className="w-12 h-12 rounded-xl bg-slate-200 overflow-hidden ring-2 ring-white">
                     <img src={photo || ''} alt="Verified Selfie" className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1">
                     <p className="text-sm font-black text-slate-800">{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                     <p className="text-[10px] text-slate-400 font-bold uppercase truncate max-w-[180px]">{locationName}</p>
                  </div>
               </div>
            </div>

            <motion.button
               whileTap={{ scale: 0.98 }}
               onClick={() => setStep('IDLE')}
               className="w-full bg-slate-900 text-white py-6 rounded-[2rem] font-black uppercase tracking-[0.2em] shadow-xl shadow-slate-900/10 transition-all text-xs"
            >
               Finish Session
            </motion.button>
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
      
      <div className="mt-auto pt-10 text-center border-t border-slate-50 opacity-40">
         <p className="text-[7px] font-black text-slate-400 uppercase tracking-[0.3em] mb-1">Managed for Harihans Pvt Ltd</p>
         <p className="text-[9px] font-bold text-slate-500">Developed by <span className="text-slate-700">Harsh Khambra</span></p>
      </div>
    </div>
  );
};


export default Attendance;
