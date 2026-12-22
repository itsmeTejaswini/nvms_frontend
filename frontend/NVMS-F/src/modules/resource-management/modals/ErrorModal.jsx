import React from "react";

const ErrorModal = ({ isOpen, message, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
      {/* Animated Backdrop */}
      <div
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-md transition-opacity duration-300"
        onClick={onClose}
      />

      {/* Modal Card */}
      <div className="relative w-full max-w-sm transform overflow-hidden rounded-[2.5rem] bg-white/95 p-8 shadow-[0_20px_50px_rgba(0,0,0,0.15)] transition-all duration-300 animate-in fade-in zoom-in-95">
        
        {/* Close Button - Using a manual SVG for the X icon */}
        <button
          onClick={onClose}
          className="absolute right-6 top-6 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-all"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div className="flex flex-col items-center text-center">
          {/* Icon Container - Using a manual SVG for the Error icon */}
          <div className="relative mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-rose-50 text-rose-500 shadow-inner shadow-rose-100">
            <div className="absolute inset-0 animate-ping rounded-3xl bg-rose-200 opacity-20" />
            <svg 
              xmlns="http://www.w3.org/2000/svg" 
              fill="none" 
              viewBox="0 0 24 24" 
              strokeWidth={1.5} 
              stroke="currentColor" 
              className="w-12 h-12"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
            </svg>
          </div>

          {/* Typography */}
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Oops! Something went wrong
          </h2>
          <div className="mt-4 h-[1px] w-12 bg-slate-100" />

          <p className="mt-4 text-base leading-relaxed text-slate-500 font-medium">
            {message || "We encountered an unexpected error while processing your request. Please try again."}
          </p>

          {/* Primary Action Button */}
          <button
            onClick={onClose}
            className="mt-10 w-full rounded-2xl bg-slate-900 py-4 text-sm font-bold uppercase tracking-widest text-white shadow-lg shadow-slate-200 transition-all hover:bg-slate-800 hover:shadow-xl active:scale-[0.98]"
          >
            Dismiss & Retry
          </button>

          {/* Secondary Subtle Link */}
          <button
            onClick={onClose}
            className="mt-4 text-sm font-semibold text-slate-400 hover:text-slate-600 transition-colors"
          >
            Close window
          </button>
        </div>
      </div>
    </div>
  );
};

export default ErrorModal;