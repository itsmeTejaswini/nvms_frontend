import React from "react";

const SelectField = ({
    label,
    icon: Icon,
    name,
    value,
    onChange,
    options = [],
    placeholder = "Select an option",
    required = false,
    error,
}) => (
    <div className="flex flex-col gap-1.5 w-full">
        <label htmlFor={name} className="text-xs font-semibold uppercase tracking-wider text-slate-600 px-1">
            {label}
            {required && <span className="text-rose-500 ml-1">*</span>}
        </label>

        <div className="relative group">
            {Icon && (
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-600 transition-colors duration-200">
                    <Icon fontSize="small" />
                </div>
            )}
            <select
                id={name}
                name={name}
                value={value}
                onChange={onChange}
                required={required}
                className={`w-full ${Icon ? "pl-11" : "pl-4"} pr-9 py-3 rounded-2xl text-sm font-medium text-slate-800 transition-all duration-200 outline-none cursor-pointer ${
                    error
                        ? "bg-rose-50/40 border border-rose-400 focus:ring-4 focus:ring-rose-500/15"
                        : "bg-slate-50/70 hover:bg-slate-50 focus:bg-white border border-slate-200/90 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                }`}
            >
                <option value="">{placeholder}</option>
                {options.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                        {opt.label}
                    </option>
                ))}
            </select>
        </div>

        {error && <p className="text-xs text-rose-600 px-1 font-medium">{error}</p>}
    </div>
);

export default SelectField;