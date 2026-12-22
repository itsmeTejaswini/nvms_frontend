import React from "react";
import { Close, Fullscreen, FullscreenExit } from "@mui/icons-material";

const FilePreviewModal = ({ isOpen, fileKey, previews, isMaximized, setIsMaximized, onClose }) => {
  if (!isOpen) return null;

  const fileUrl = previews[fileKey];
  const isImage = fileUrl?.match(/image.*/);

  return (
    <div
      className={`fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center transition-all duration-300 ${
        isMaximized ? "p-0" : "p-4 md:p-8"
      }`}
    >
      <div
        className={`bg-white shadow-2xl flex flex-col transition-all duration-300 ease-in-out ${
          isMaximized ? "w-full h-full max-w-none max-h-none rounded-none" : "max-w-5xl w-full rounded-[32px] max-h-[90vh] overflow-hidden"
        }`}
      >
        {/* TOP NAVIGATION BAR */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 select-none">
          <h3 className="text-xl font-bold text-slate-900">
            {fileKey === "photo" ? "Vendor Photo Preview" : `${fileKey} Document Preview`}
          </h3>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); setIsMaximized(!isMaximized); }}
              className="p-2 text-slate-500 hover:bg-slate-100 hover:text-indigo-600 rounded-full transition-all duration-200"
              title={isMaximized ? "Minimize Window" : "Maximize Window"}
            >
              {isMaximized ? <FullscreenExit sx={{ fontSize: 24 }} /> : <Fullscreen sx={{ fontSize: 24 }} />}
            </button>

            <button
              onClick={(e) => { e.stopPropagation(); onClose(); }}
              className="ml-2 p-2 bg-slate-50 hover:bg-red-50 hover:text-red-600 text-slate-500 rounded-full transition-all duration-200"
            >
              <Close sx={{ fontSize: 24 }} />
            </button>
          </div>
        </div>

        {/* CONTENT AREA */}
        <div className={`flex-1 bg-slate-50 flex items-center justify-center overflow-hidden ${isMaximized ? "p-0" : "p-6"}`}>
          {fileUrl ? (
            isImage ? (
              <img
                src={fileUrl}
                alt="Full preview"
                className={`object-contain transition-all duration-300 ${isMaximized ? "w-full h-full" : "max-h-full shadow-lg rounded-xl"}`}
              />
            ) : (
              <iframe
                src={fileUrl}
                title="Document Preview"
                className={`border-none transition-all duration-300 ${isMaximized ? "w-full h-full" : "w-full h-full rounded-xl"}`}
              />
            )
          ) : (
            <div className="text-slate-400 font-medium">No preview available</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FilePreviewModal;