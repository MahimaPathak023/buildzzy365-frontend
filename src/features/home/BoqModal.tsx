import React, { useState } from "react";
import { X, Upload, Camera, FileText, CheckCircle2 } from "lucide-react";
import { useNotification } from "../../components/common/notifications";

interface BoqModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const MAX_BOQ_FILE_SIZE_BYTES = 10 * 1024 * 1024;
const ALLOWED_BOQ_MIME_TYPES = new Set([
  "application/pdf",
  "text/csv",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

export const BoqModal: React.FC<BoqModalProps> = ({ isOpen, onClose }) => {
  const { notify } = useNotification();
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!ALLOWED_BOQ_MIME_TYPES.has(file.type) || file.size > MAX_BOQ_FILE_SIZE_BYTES) {
      e.target.value = "";
      setSelectedFileName(null);
      notify("Use a PDF, CSV, XLSX, or DOCX file no larger than 10MB.", "error");
      return;
    }
    setSelectedFileName(file.name);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitted(true);
    setTimeout(() => {
      setIsSubmitted(false);
      setSelectedFileName(null);
      onClose();
      notify("BOQ uploaded. We are extracting material lines for supplier quotes.", "success");
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#D1F0DF] text-[#086B3A] flex items-center justify-center">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#1F2937]">Upload BOQ (Bill of Quantities)</h3>
              <p className="text-[11px] text-[#6B7280]">Get competitive bids from verified local yards</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          
          {/* Drag & Drop Upload Zone */}
          <label className="border-2 border-dashed border-[#086B3A]/40 bg-[#D1F0DF]/20 hover:bg-[#D1F0DF]/30 rounded-2xl p-6 text-center space-y-3 cursor-pointer transition-colors block">
            <input
              type="file"
              accept=".pdf,.xlsx,.csv,.docx"
              onChange={handleFileChange}
              className="hidden"
            />
            <div className="w-12 h-12 rounded-2xl bg-[#D1F0DF] text-[#086B3A] mx-auto flex items-center justify-center shadow-xs">
              <Upload className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-[#1F2937]">
                {selectedFileName ? (
                  <span className="text-[#086B3A]">{selectedFileName}</span>
                ) : (
                  "Drag & drop your BOQ document here, or browse"
                )}
              </h4>
              <p className="text-[10px] text-[#6B7280] mt-1">
                Supports PDF, Excel (.xlsx, .csv), Word (.docx) up to 10MB
              </p>
            </div>
            <span className="inline-block bg-[#086B3A] hover:bg-[#06522c] text-white px-4 py-2 rounded-xl text-xs font-bold shadow-xs transition-colors">
              {selectedFileName ? "Change Document" : "Browse Computer"}
            </span>
          </label>

          <div className="flex items-center space-x-3 text-xs text-slate-400">
            <div className="flex-1 h-px bg-slate-200"></div>
            <span className="text-[11px] text-[#6B7280] font-medium">or capture physical sheet</span>
            <div className="flex-1 h-px bg-slate-200"></div>
          </div>

          {/* Take a Photo CTA */}
          <button
            type="button"
            onClick={() => notify("Camera capture will be available in the mobile app.")}
            className="w-full py-2.5 border border-slate-300 hover:border-slate-400 text-[#1F2937] rounded-xl text-xs font-bold flex items-center justify-center space-x-2 transition-colors hover:bg-slate-50"
          >
            <Camera className="w-4 h-4 text-[#6B7280]" />
            <span>Take a Photo with Camera</span>
          </button>

          {/* 3-Step AI Workflow Feature Row */}
          <div className="pt-2 border-t border-slate-100 grid grid-cols-3 gap-2 text-center">
            <div className="p-2.5 bg-slate-50 rounded-xl">
              <div className="text-[#086B3A] font-extrabold text-xs mb-0.5">1. AI Analysis</div>
              <div className="text-[9px] text-[#6B7280] leading-tight">Extracts lines & specs</div>
            </div>
            <div className="p-2.5 bg-slate-50 rounded-xl">
              <div className="text-[#086B3A] font-extrabold text-xs mb-0.5">2. Multiple Quotes</div>
              <div className="text-[9px] text-[#6B7280] leading-tight">Top yards bid &lt;2 hrs</div>
            </div>
            <div className="p-2.5 bg-slate-50 rounded-xl">
              <div className="text-[#086B3A] font-extrabold text-xs mb-0.5">3. Best Deal</div>
              <div className="text-[9px] text-[#6B7280] leading-tight">Compare & checkout</div>
            </div>
          </div>

          <button
            type="submit"
            disabled={!selectedFileName || isSubmitted}
            className="w-full py-3 bg-[#086B3A] hover:bg-[#06522c] disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-md transition-colors flex items-center justify-center space-x-2"
          >
            {isSubmitted ? (
              <>
                <CheckCircle2 className="w-4 h-4 animate-spin" />
                <span>Processing BOQ with AI...</span>
              </>
            ) : (
              <span>Submit BOQ for Sealed Supplier Bids</span>
            )}
          </button>
        </form>

      </div>
    </div>
  );
};
