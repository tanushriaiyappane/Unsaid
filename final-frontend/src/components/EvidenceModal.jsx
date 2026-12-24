import { useState } from "react";
import { X, ImageOff } from "lucide-react";

export default function EvidenceModal({ src, onClose }) {
  const [failed, setFailed] = useState(false);

  if (!src) return null;

  return (
    <div
      className="fixed inset-0 bg-black/85 z-[4000] flex items-center justify-center p-6"
      onClick={onClose}
    >
      <button
        onClick={onClose}
        className="absolute top-6 right-6 text-[#E7ECF3] hover:text-[#FF7A45]"
      >
        <X size={24} />
      </button>

      {failed ? (
        <div
          className="bg-[#12171F] border border-[#232B37] rounded-lg p-8 max-w-md text-center"
          onClick={(e) => e.stopPropagation()}
        >
          <ImageOff className="mx-auto text-[#7C8798] mb-3" size={32} />
          <p className="text-sm text-[#E7ECF3] mb-1">Evidence photo unavailable</p>
          <p className="text-xs text-[#7C8798] break-all">{src}</p>
          <p className="text-xs text-[#7C8798] mt-3">
            This file may have been overwritten by a later detection run — check
            that this exact URL still resolves in your Supabase storage bucket.
          </p>
        </div>
      ) : (
        <img
          src={src}
          className="max-h-full max-w-full rounded-lg border border-[#232B37]"
          alt="Evidence frame"
          onClick={(e) => e.stopPropagation()}
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}
