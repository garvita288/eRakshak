
import React from "react";
import {
  UploadCloud,
  FileImage,
  FileVideo,
  FileAudio,
  FileText,
  X,
} from "lucide-react";

import { showError } from "../utils/toast";

function EvidenceUpload({ files, onChange }) {
  const handleFiles = (event) => {
    const selected = Array.from(event.target.files || []);
    const maxSize = 20 * 1024 * 1024;

    const valid = selected.filter((file) => file.size <= maxSize);
    const rejected = selected.filter((file) => file.size > maxSize);

    if (rejected.length) {
      showError("Some files were larger than 20 MB and were not added.");
    }

    onChange([...files, ...valid]);
    event.target.value = "";
  };

  const removeFile = (index) => {
    onChange(files.filter((_, i) => i !== index));
  };

  const getIcon = (file) => {
    if (file.type.startsWith("image/")) return FileImage;
    if (file.type.startsWith("video/")) return FileVideo;
    if (file.type.startsWith("audio/")) return FileAudio;
    return FileText;
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-[#041936]">
          Upload Evidence
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Attach relevant photographs, videos, recordings or documents.
        </p>
      </div>

      <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 px-5 py-12 text-center transition hover:border-emerald-500 hover:bg-emerald-50/50">
        <div className="rounded-full bg-blue-100 p-4 text-blue-800">
          <UploadCloud size={30} />
        </div>

        <h3 className="mt-4 font-bold text-[#041936]">
          Choose files to upload
        </h3>

        <p className="mt-2 text-sm text-slate-500">
          Select photos, videos, audio or documents from your device
        </p>

        <span className="mt-4 rounded-lg bg-[#041936] px-5 py-2.5 text-sm font-semibold text-white">
          Browse Files
        </span>

        <span className="mt-3 text-xs text-slate-400">
          Maximum 20 MB per file
        </span>

        <input
          type="file"
          multiple
          accept="image/*,video/*,audio/*,.pdf,.doc,.docx"
          onChange={handleFiles}
          className="hidden"
        />
      </label>

      <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
        <p className="text-sm font-semibold text-blue-900">
          Evidence upload guidelines
        </p>

        <ul className="mt-2 list-inside list-disc space-y-1 text-xs leading-5 text-blue-800">
          <li>Upload only relevant evidence.</li>
          <li>Do not edit or alter original evidence files.</li>
          <li>Do not upload unrelated or illegal content.</li>
          <li>Keep original files safely stored.</li>
        </ul>
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-semibold text-[#041936]">
            Selected Files
          </h3>

          <span className="text-xs text-slate-500">
            {files.length} file(s)
          </span>
        </div>

        {files.length === 0 ? (
          <div className="rounded-lg border border-slate-200 bg-white p-6 text-center text-sm text-slate-400">
            No evidence files selected yet.
          </div>
        ) : (
          <div className="space-y-2">
            {files.map((file, index) => {
              const Icon = getIcon(file);

              return (
                <div
                  key={`${file.name}-${index}`}
                  className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3"
                >
                  <div className="rounded-lg bg-emerald-50 p-2 text-emerald-700">
                    <Icon size={21} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-700">
                      {file.name}
                    </p>

                    <p className="text-xs text-slate-400">
                      {(file.size / (1024 * 1024)).toFixed(2)} MB
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeFile(index)}
                    className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                    aria-label={`Remove ${file.name}`}
                  >
                    <X size={18} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default EvidenceUpload;
