import React, { useState, useRef, useEffect } from 'react';

const LevelGridPicker = ({ formData, handleInputChange, BusinessIcon }) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  // FIX 1: Change id to be a number instead of a string "levelX"
  const levels = [...Array(18)].map((_, i) => ({
    id: i + 1, // This will now be 1, 2, 3... instead of "level1", "level2"...
    label: `Level ${i + 1}`,
  }));

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const onSelect = (level) => {
    // FIX 2: level.id is now a number, which matches the backend Integer requirement
    handleInputChange({
      target: { name: 'level', value: level.id }
    });
    setIsOpen(false);
  };


  return (
    <div className="flex flex-col gap-1.5 w-full" ref={containerRef}>
      <label className="text-sm font-semibold text-slate-700 ml-1">Company Level</label>
      <div className="relative">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className={`w-full pl-11 pr-10 py-3 bg-slate-50/50 border rounded-2xl text-slate-700 font-medium text-left focus:outline-none transition-all flex items-center justify-between shadow-sm ${isOpen ? 'border-indigo-600 ring-4 ring-indigo-500/10' : 'border-slate-200'
            }`}
        >
          <div className="flex items-center gap-2">
            {BusinessIcon && <BusinessIcon fontSize="small" style={{ color: '#94a3b8' }} />}
            <span className="truncate text-sm">
              {/* FIX 3: Update the lookup logic to compare numbers */}
              {formData.level ? levels.find(l => l.id === formData.level)?.label : 'Select Level'}
            </span>
          </div>
          {/* ... (SVG icon remains the same) */}
        </button>

        {isOpen && (
          <div
            className="absolute left-0 right-0 mt-1 z-[9999] bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden"
            style={{ maxHeight: '120px' }}
          >
            <div className="p-2 overflow-y-auto custom-scrollbar" style={{ maxHeight: '120px' }}>
              <div className="grid grid-cols-3 gap-1.5">
                {levels.map((lvl) => {
                  // FIX 4: Comparison now works with numbers
                  const isSelected = formData.level === lvl.id;
                  return (
                    <button
                      key={lvl.id}
                      type="button"
                      onClick={() => onSelect(lvl)}
                      className={`py-1.5 text-[10px] sm:text-xs font-semibold rounded-lg transition-all text-center whitespace-nowrap ${isSelected
                          ? 'bg-indigo-600 text-white shadow-md'
                          : 'text-slate-600 hover:bg-indigo-50 hover:text-indigo-600'
                        }`}
                    >
                      {lvl.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
      {/* ... (Styles remain the same) */}

      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f8fafc;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 10px;
        }
      `}</style>
      
    </div>
  );
};



export default LevelGridPicker;