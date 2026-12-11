import React, { useEffect, useState } from "react";
import { Eye, X, Image as ImageIcon } from "lucide-react";
import API from "../../api/axios";

function AdminOCRDocument({ complaintId, fileName }) {
  const [imageUrl, setImageUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showFullImage, setShowFullImage] = useState(false);

  useEffect(() => {
    let objectUrl = "";

    const fetchImage = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await API.get(
          `/admin/complaints/${complaintId}/ocr-image`,
          { responseType: "blob" }
        );

        objectUrl = URL.createObjectURL(response.data);
        setImageUrl(objectUrl);
      } catch (err) {
        console.error("OCR image loading error:", err);

        setError(
          err.response?.data?.message ||
            "Unable to load the identity document."
        );
      } finally {
        setLoading(false);
      }
    };

    if (complaintId) {
      fetchImage();
    }

    return () => {
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [complaintId]);

  return (
    <>
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
        <div className="mb-3 flex items-center gap-2">
          <ImageIcon size={19} className="text-emerald-700" />

          <div className="min-w-0">
            <h4 className="text-sm font-bold text-[#041936]">
              Uploaded Identity Document
            </h4>

            <p className="mt-1 break-all text-xs text-slate-500">
              {fileName || "Identity document"}
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-48 items-center justify-center rounded-lg bg-white">
            <div className="text-center">
              <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-emerald-600" />
              <p className="mt-3 text-sm text-slate-500">
                Loading document...
              </p>
            </div>
          </div>
        ) : error ? (
          <div className="rounded-lg border border-red-100 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        ) : imageUrl ? (
          <>
            <div className="overflow-hidden rounded-lg border border-slate-200 bg-white p-2">
              <img
                src={imageUrl}
                alt="Uploaded PAN Card or Aadhaar Card"
                className="mx-auto max-h-[550px] w-full object-contain"
              />
            </div>

            <button
              type="button"
              onClick={() => setShowFullImage(true)}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-[#041936] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
            >
              <Eye size={16} />
              View Full Document
            </button>
          </>
        ) : null}
      </div>

      {showFullImage && imageUrl && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center bg-black/90 p-3 sm:p-6"
          onClick={() => setShowFullImage(false)}
        >
          <button
            type="button"
            onClick={() => setShowFullImage(false)}
            className="absolute right-4 top-4 rounded-full bg-white p-2 text-slate-800 hover:bg-slate-200"
            aria-label="Close image"
          >
            <X size={22} />
          </button>

          <img
            src={imageUrl}
            alt="Full identity document"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] max-w-full rounded-lg bg-white object-contain"
          />
        </div>
      )}
    </>
  );
}

export default AdminOCRDocument;