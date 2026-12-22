// src/components/CompanySelect.jsx
import React, { useState } from 'react';

const CompanySelect = ({ companies, formData, handleInputChange }) => {
  const [isOpen, setIsOpen] = useState(false);

  const toggleDropdown = () => setIsOpen(!isOpen);

  const onSelectCompany = (company) => {
    const fakeEvent = {
      target: {
        name: 'sourceCompany',
        value: company,
      },
    };
    handleInputChange(fakeEvent);
    setIsOpen(false);
  };

  return (
    <div className="flex flex-col gap-1.5 w-full">
      <label className="text-sm font-semibold text-slate-700 ml-1">Source Company</label>
      <div className="relative">
        {/* Trigger Box */}
        <div
          onClick={toggleDropdown}
          className="w-full pl-11 pr-10 py-3 bg-slate-50/50 border border-slate-200 rounded-2xl text-slate-700 font-medium cursor-pointer flex items-center justify-between focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-600 focus:bg-white transition-all shadow-2xs"
        >
          {/* Business Icon (SVG Replacement) */}
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <svg 
              xmlns="http://www.w3.org/2000/svg" 
              width="18" 
              height="18" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="2" 
              strokeLinecap="round" 
              strokeLinejoin="round"
            >
              <rect width="20" height="14" x="2" y="7" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>
            </svg>
          </div>

          <span className="truncate">
            {formData.sourceCompany || "Select Company"}
          </span>

          {/* Chevron Down Icon (SVG Replacement) */}
          <svg 
            className={`text-slate-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} 
            xmlns="http://www.w3.org/2000/svg" 
            width="18" 
            height="18" 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="2" 
            strokeLinecap="round" 
            strokeLinejoin="round"
          >
            <path d="m6 9 6 6 6-6"/>
          </svg>
        </div>

        {/* Compact Dropdown List */}
        {isOpen && (
          <>
            {/* Invisible overlay to close dropdown when clicking outside */}
            <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)}></div>
            
            <div className="absolute z-50 w-full mt-2 bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden">
              <div className="max-h-[200px] overflow-y-auto py-1">
                {companies.map((company) => (
                  <div
                    key={company}
                    onClick={() => onSelectCompany(company)}
                    className={`px-4 py-2.5 text-sm cursor-pointer transition-colors
                      ${formData.sourceCompany === company
                        ? 'bg-indigo-50 text-indigo-600 font-semibold'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-indigo-600'
                      }`}
                  >
                    {company}
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default CompanySelect;