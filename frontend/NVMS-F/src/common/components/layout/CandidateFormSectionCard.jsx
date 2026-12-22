import React from "react";

const FormSectionCard = ({ icon: Icon, iconTone = "indigo", title, subtitle, children, className = "" }) => {
    const tones = {
        indigo: "bg-indigo-500/10 text-indigo-600 ring-1 ring-indigo-500/15",
        violet: "bg-violet-500/10 text-violet-600 ring-1 ring-violet-500/15",
        sky: "bg-sky-500/10 text-sky-600 ring-1 ring-sky-500/15",
        emerald: "bg-emerald-500/10 text-emerald-600 ring-1 ring-emerald-500/15",
    };

    return (
        <section
            className={`bg-white/90 backdrop-blur-xl rounded-3xl p-5 md:p-7 border border-slate-200/75 shadow-[0_8px_30px_rgb(15,23,42,0.04)] transition-all duration-300 hover:shadow-[0_12px_36px_rgb(15,23,42,0.07)] ${className}`}
        >
            <div className="flex items-center gap-3.5 mb-6">
                <div className={`p-2.5 rounded-2xl shrink-0 transition-transform duration-200 ${tones[iconTone] || tones.indigo}`}>
                    <Icon fontSize="small" />
                </div>
                <div>
                    <h2 className="text-base md:text-lg font-bold tracking-tight text-slate-900">{title}</h2>
                    {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
                </div>
            </div>
            {children}
        </section>
    );
};

export default FormSectionCard;