import React, { useState } from "react";
import { CheckCircle, ContentCopy, Check, Close, Badge, Person, Domain } from "@mui/icons-material";
  
const SuccessModal = ({ isOpen, vendorId, data, onClose }) => {
  // DEBUG: This will show you in the console exactly what is being passed
  console.log("SUCCESS MODAL RECEIVED DATA:", data);

  /**
   * FIX: Data Unwrapping Logic
   * Based on your Network Tab screenshot, the backend sends: { success: true, data: { fullName: "..." } }
   * If 'data' contains another 'data' property, we use that instead.
   */
  // We add a fallback just in case the parent passes the whole envelope.
  const vendorInfo = data?.data ? data.data : data;
  
  const [copied, setCopied] = useState(false);
  
  if (!isOpen) return null;
  
  const handleCopy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy!", err);
    }
  };
  
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8">
      {/* Ultra-smooth Backdrop */}
      <div
        className="absolute inset-0 bg-slate-900/50 backdrop-blur-md transition-opacity"
        onClick={onClose}
      />
  
      {/* Main Enhanced Modal Container */}
      <div className="relative w-full max-w-2xl overflow-hidden rounded-[2.5rem] bg-white shadow-[0_40px_80px_-15px_rgba(0,0,0,0.3)] transition-all animate-in fade-in zoom-in duration-300">
  
        {/* Close Button (Top Right) */}
        <div className="absolute right-6 top-6 z-10">
          <button onClick={onClose} className="p-2 text-slate-300 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-all">
            <Close fontSize="small" />
          </button>
        </div>
  
        <div className="flex flex-col md:flex-row">
  
          {/* LEFT COLUMN: The "Success Badge" Area */}
          <div className="flex flex-col items-center justify-center bg-gradient-to-b from-slate-50 to-slate-100 px-8 py-12 md:w-5/12 border-b md:border-b-0 md:border-r border-slate-200/60">
            <div className="relative mb-6">
              {/* Pulse Effect */}
              <div className="absolute inset-0 animate-ping rounded-full bg-emerald-400 opacity-20"></div >
              <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-white text-emerald-500 shadow-xl shadow-emerald-100">
                <CheckCircle sx={{ fontSize: 50 }} />
              </div >
            </div >
  
            <h2 className="text-2xl font-black text-slate-900 text-center tracking-tight">Success!</h2 >
            <p className="mt-2 text-xs font-medium text-slate-500 text-center leading-relaxed px-4">
              Vendor profile is now live in the NVMS ecosystem.
            </p>
  
            {/* ID Section - Elevated Card Look */}
            <div className="mt-4 p-4 bg-slate-50 rounded-2xl border border-slate-200">
              <p className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold">Generated Vendor ID</p>
              <div className="flex items-center justify-between mt-1">
                <p className="text-xl font-mono font-bold text-indigo-600">{vendorId}</p>
                <button
                  onClick={() => handleCopy(vendorId)}
                  className="p-2 hover:bg-indigo-100 rounded-lg transition-colors"
                >
                  {copied ? <Check fontSize="small" /> : <ContentCopy fontSize="small" />}
                </button>
              </div >
            </div >
          </div >
  
          {/* RIGHT COLUMN: The Summary Data */}
          <div className="flex flex-col flex-1 bg-white p-8 md:p-10">
            <div className="mb-8">
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">
                Onboarding Summary
              </h3>
              <div className="h-1 w-10 bg-indigo-500 rounded-full mt-1"></div>
            </div >
  
            <div className="space-y-6">
              {/* Data Row 1: Vendor Name */}
              <div className="group flex items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300">
                  <Person sx={{ fontSize: 24 }} />
                </div >
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">Vendor Name</span >
                  {/* Using vendorInfo (unwrapped) instead of data */}
                  <span className="text-sm font-bold text-slate-800">{vendorInfo?.fullName || vendorInfo?.name || 'Not provided'}</span>
                </div >
              </div >
  
              {/* Data Row 2: Department */}
              <div className="group flex items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-all duration-300">
                  <Domain sx={{ fontSize: 24 }} />
                </div >
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">Department</span >
                  {/* Using vendorInfo (unwrapped) instead of data */}
                  <span className="text-sm font-bold text-slate-800">{vendorInfo?.department || 'N/A'}</span>
                </div >
              </div >
  
              {/* Data Row 3: Project Manager */}
              <div className="group flex items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 group-hover:bg-amber-600 group-hover:text-white transition-all duration-300">
                  <Badge sx={{ fontSize: 24 }} />
                </div >
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">Project Manager</span >
                  {/* Using vendorInfo (unwrapped) instead of data */}
                  <span className="text-sm font-bold text-slate-800">{vendorInfo?.projectManagerInCharge || 'N/A'}</span>
                </div >
              </div >
            </div >
  
            {/* Primary Action Button (Bottom) */}
            <div className="mt-auto pt-10">
              <button
                onClick={onClose}
                className="group relative w-full overflow-hidden rounded-2xl bg-slate-900 py-4 text-sm font-bold text-white shadow-xl transition-all hover:bg-slate-800 active:scale-[0.98]"
              >
                <span className="relative z-10 flex items-center justify-center gap-2">
                  Back to Dashboard
                </span >
                <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/10 to-transparent group-hover:animate-[shimmer_1.5s_infinite]"></div>
              </button>
            </div >
          </div >
  
        </div >
      </div >
    </div >
  );
};
  
export default SuccessModal;