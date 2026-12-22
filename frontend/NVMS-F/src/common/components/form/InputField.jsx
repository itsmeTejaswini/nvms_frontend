import React from "react";
  
const InputField = ({
    label,
    icon: Icon,
    type = "text",
    name,
    placeholder,
    required = false,
    value,
    onChange,
    error,
    hint,
    jsx, // <--- ADD THIS LINE HERE to "catch" the prop
}) => (
    <div className="flex flex-col gap-1.5 w-full">
        <div className="flex items-center justify-between px-1">
            <label htmlFor={name} className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                {label}
                {required && <span className="text-rose-500 ml-1">*</span>}
            </label>
            {hint && <span className="text-[11px] text-slate-400">{hint}</span>}
        </div>
  
        <div className="relative group">
            {Icon && (
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-600 transition-colors duration-200">
                    <Icon fontSize="small" />
                </div>
            )}
            <input
                id={name}
                type={type}
                name={name}
                placeholder={placeholder}
                required={required}
                value={value}
                onChange={onChange}
                className={`w-full ${Icon ? "pl-11" : "pl-4"} pr-4 py-3 rounded-2xl text-sm font-medium text-slate-800 placeholder:text-slate-400 transition-all duration-200 outline-none ${
                    error
                        ? "bg-rose-50/40 border border-rose-400 focus:ring-4 focus:ring-rose-500/15"
                        : "bg-slate-50/70 hover:bg-slate-50 focus:bg-white border border-slate-200/90 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                }`}
            />
        </div>
  
        {error && (
            <p className="text-xs text-rose-600 px-1 font-medium transition-opacity duration-200">
                {error}
            </p>
        )}
    </div>
);
  
export default InputField;