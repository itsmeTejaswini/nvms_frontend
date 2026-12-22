import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';

const PmSelect = ({
  label,
  name,
  options,
  formData,
  handleInputChange,
  icon: Icon
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [dropdownHeight, setDropdownHeight] = useState(150); // Set a default matching max-h
  const triggerRef = useRef(null);
  const listRef = useRef(null);

  const toggleDropdown = () => setIsOpen(!isOpen);

  const onSelect = (value) => {
    const fakeEvent = { target: { name, value } };
    handleInputChange(fakeEvent);
    setIsOpen(false);
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (triggerRef.current && !triggerRef.current.contains(event.target)) {
        // If clicking outside, check if it's also outside the portal list
        if (listRef.current && !listRef.current.contains(event.target)) {
          setIsOpen(false);
        }
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Updated Logic: Calculate position to appear ABOVE the trigger
  const getPortalStyles = () => {
    if (!triggerRef.current) return {};
    const rect = triggerRef.current.getBoundingClientRect();
    
    // Calculate top: Trigger Top - Dropdown Height - Small Gap (4px)
    // We use window.scrollY to account for page scrolling
    const topPosition = rect.top + window.scrollY - dropdownHeight - 4;

    return {
      position: 'fixed',
      top: `${rect.top + window.scrollY - dropdownHeight - 4}px`, 
      left: `${rect.left + window.scrollX}px`,
      width: `${rect.width}px`,
      zIndex: 9999,
    };
  };

  return (
    <div className="flex flex-col gap-1.5 w-full">
      <label className="text-sm font-semibold text-slate-700 ml-1">{label}</label>
      <div className="relative">
        {/* Trigger Box */}
        <div
          ref={triggerRef}
          onClick={toggleDropdown}
          className="w-full pl-11 pr-10 py-3 bg-slate-50/50 border border-slate-200 rounded-2xl text-slate-700 font-medium cursor-pointer flex items-center justify-between focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-600 focus:bg-white transition-all shadow-2xs"
        >
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            {Icon ? <Icon size={18} /> : (
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="14" x="2" y="7" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>
            )}
          </div>
          <span className="truncate">{formData[name] || `Select ${label}`}</span>
          <svg
            className={`text-slate-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
            xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
          >
            <path d="m6 9 6 6 6-6"/>
          </svg>
        </div>

        {/* Dropdown Portal */}
        {isOpen && createPortal(
          <>
            <div className="fixed inset-0 z-[9998]" onClick={() => setIsOpen(false)} />
            <div 
              ref={listRef}
              style={getPortalStyles()} 
              className="z-[9999] bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden"
            >
              <div 
                className="max-h-[150px] overflow-y-auto py-0.5 custom-scrollbar"
                onMouseEnter={() => setDropdownHeight(listRef.current.scrollHeight)}
              >
                {options.map((opt) => (
                  <div
                    key={opt}
                    onClick={() => onSelect(opt)}
                    className={`px-4 py-2 text-sm cursor-pointer transition-colors
                      ${formData[name] === opt
                        ? 'bg-indigo-50 text-indigo-600 font-semibold'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-indigo-600'
                      }`}
                  >
                    {opt}
                  </div>
                ))}
              </div>
            </div>
          </>,
          document.body
        )}
      </div>
    </div>
  );
};

export default PmSelect;