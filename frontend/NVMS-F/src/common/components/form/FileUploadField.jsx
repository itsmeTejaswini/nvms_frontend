import React from "react";

const FileUploadField = ({
    label,
    icon: Icon,
    fileKey,
    accept,
    description,
    file,
    preview,
    handleFileChange,
    error,
    onPreview,
}) => (
    <div
        className={`group rounded-2xl p-4 border transition-all duration-200 ${
            error
                ? "border-rose-300 bg-rose-50/30"
                : file
                ? "border-emerald-200 bg-emerald-50/30"
                : "border-slate-200/80 bg-slate-50/50 hover:border-indigo-300 hover:bg-indigo-50/20"
        }`}
    >
        <div className="flex items-start justify-between gap-3 mb-3">
            <div className="flex items-center gap-3">
                <div className="p-2.5 bg-white rounded-xl text-slate-600 border border-slate-200/70 shadow-2xs group-hover:text-indigo-600 transition-colors">
                    <Icon fontSize="small" />
                </div>
                <div>
                    <p className="text-sm font-semibold text-slate-800">{label}</p>
                    <p className="text-xs text-slate-500">{description}</p>
                </div>
            </div>

            {preview && (
                <button
                    type="button"
                    onClick={() => onPreview(fileKey)}
                    className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-xl transition-colors cursor-pointer shrink-0"
                >
                    Preview
                </button>
            )}
        </div>

        <label className="block cursor-pointer">
            <input
                type="file"
                accept={accept}
                onChange={(e) => handleFileChange(e, fileKey)}
                className="block w-full text-xs text-slate-500 file:mr-3 file:py-2 file:px-3.5 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-slate-900 file:text-white hover:file:bg-indigo-600 file:transition-colors file:cursor-pointer"
            />
        </label>

        {file && (
            <p className="text-[11px] text-emerald-700 font-medium mt-2 truncate">
                Selected: {file.name}
            </p>
        )}

        {error && <p className="text-xs text-rose-600 font-medium mt-2">{error}</p>}
    </div>
);

export default FileUploadField;