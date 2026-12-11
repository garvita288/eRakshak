
import React, { useEffect, useState } from "react";
import {
  Upload,
  FileImage,
  ScanText,
  Copy,
  Trash2,
  Clock,
  CheckCircle2,
  ArrowLeft,
  FileText,
  Loader2,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import API from "../api/axios";

const serverOrigin = (
  API.defaults.baseURL || "http://localhost:5000/api"
).replace(/\/api\/?$/, "");

function OCRVerification() {
  const navigate = useNavigate();

  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [language, setLanguage] = useState("eng+hin");

  const [extractedText, setExtractedText] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const [records, setRecords] = useState([]);
  const [activeRecord, setActiveRecord] = useState(null);

  // --------------------------------
  // LOAD OCR HISTORY
  // --------------------------------

  const fetchRecords = async () => {
    try {
      const response = await API.get("/ocr/my-records");

      setRecords(response.data.records || []);
    } catch (error) {
      console.error("OCR history error:", error);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, []);

  // --------------------------------
  // IMAGE SELECTION
  // --------------------------------

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!["image/jpeg", "image/png"].includes(file.type)) {
      toast.error("Please upload a JPG or PNG image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be below 5 MB.");
      return;
    }

    if (preview) {
      URL.revokeObjectURL(preview);
    }

    setImage(file);
    setPreview(URL.createObjectURL(file));

    setExtractedText("");
    setActiveRecord(null);
  };

  // --------------------------------
  // OCR EXTRACTION + DATABASE SAVE
  // --------------------------------

  const handleExtract = async () => {
    if (!image) {
      toast.error("Please upload a document image first.");
      return;
    }

    setIsProcessing(true);
    setExtractedText("");

    try {
      const formData = new FormData();

      formData.append("image", image);
      formData.append("language", language);

      const response = await API.post("/ocr", formData);

      if (!response.data.success) {
        throw new Error(response.data.message);
      }

      const record = response.data.record;

      setExtractedText(record.extractedText || "");
      setActiveRecord(record);

      await fetchRecords();

      toast.success("OCR completed and saved to database!");

    } catch (error) {
      console.error("OCR extraction error:", error);

      toast.error(
        error.response?.data?.message ||
        error.message ||
        "Unable to extract text."
      );
    } finally {
      setIsProcessing(false);
    }
  };

  // --------------------------------
  // COPY EXTRACTED TEXT
  // --------------------------------

  const handleCopy = async () => {
    if (!extractedText.trim()) {
      toast.error("No extracted text available.");
      return;
    }

    try {
      await navigator.clipboard.writeText(extractedText);
      toast.success("Text copied successfully!");
    } catch {
      toast.error("Unable to copy text.");
    }
  };

  // --------------------------------
  // CLEAR CURRENT FORM
  // --------------------------------

  const handleClear = () => {
    if (preview) {
      URL.revokeObjectURL(preview);
    }

    setImage(null);
    setPreview("");
    setExtractedText("");
    setActiveRecord(null);

    const input = document.getElementById("ocr-image");
    if (input) input.value = "";
  };

  // --------------------------------
  // VIEW OLD RECORD
  // --------------------------------

  const handleViewRecord = (record) => {
    setActiveRecord(record);
    setExtractedText(record.extractedText || "");
    setLanguage(record.language);

    setImage(null);

    if (preview) {
      URL.revokeObjectURL(preview);
    }

    setPreview(
      record.imagePath
        ? `${serverOrigin}${record.imagePath}`
        : ""
    );

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // --------------------------------
  // DELETE OCR RECORD
  // --------------------------------

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this OCR record?"
    );

    if (!confirmed) return;

    try {
      await API.delete(`/ocr/${id}`);

      toast.success("OCR record deleted.");

      if (activeRecord?._id === id) {
        handleClear();
      }

      fetchRecords();

    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        "Unable to delete OCR record."
      );
    }
  };

  // --------------------------------
  // DATE FORMAT
  // --------------------------------

  const formatDate = (date) => {
    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  return (
    <div className="mx-auto w-full max-w-6xl">

      {/* PAGE HEADER */}

      <div className="mb-7">
        <button
          onClick={() => navigate("/identity-verification")}
          className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-[#041936]"
        >
          <ArrowLeft size={17} />
          Back to Identity Verification
        </button>

        <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">
          CITIZEN PORTAL / IDENTITY VERIFICATION
        </p>

        <h1 className="mt-2 text-2xl font-bold text-[#041936] sm:text-3xl">
          OCR Document Verification
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Upload a sample document and extract text in Hindi or English.
        </p>
      </div>

      {/* SAFETY NOTICE */}

      <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-800">
        <strong>Academic demonstration only:</strong> Use sample,
        non-sensitive documents. Do not upload real Aadhaar documents
        or biometric information.
      </div>

      {/* UPLOAD SECTION */}

      <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-7">

        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
            <ScanText size={23} />
          </div>

          <div>
            <h2 className="font-bold text-[#041936]">
              Document OCR
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Upload an image to extract its text.
            </p>
          </div>
        </div>

        {/* FILE UPLOAD */}

        <label
          htmlFor="ocr-image"
          className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-5 py-10 text-center transition hover:border-emerald-500 hover:bg-emerald-50/40"
        >
          <div className="mb-3 rounded-full bg-blue-50 p-4 text-blue-700">
            <Upload size={28} />
          </div>

          <h3 className="font-semibold text-[#041936]">
            Upload Document Image
          </h3>

          <p className="mt-2 text-sm text-slate-500">
            Click to browse JPG, JPEG or PNG images
          </p>

          <input
            id="ocr-image"
            type="file"
            accept="image/jpeg,image/png"
            onChange={handleImageChange}
            className="hidden"
          />
        </label>

        {/* IMAGE PREVIEW */}

        {preview && (
          <div className="mt-6 rounded-xl border border-slate-200 p-5">

            <div className="mb-4 flex items-center justify-between">
              <h3 className="flex items-center gap-2 font-semibold text-[#041936]">
                <FileImage size={19} />
                Document Preview
              </h3>

              <button
                onClick={handleClear}
                disabled={isProcessing}
                className="text-sm font-medium text-red-600 hover:text-red-800 disabled:opacity-50"
              >
                Remove
              </button>
            </div>

            <div className="flex justify-center rounded-lg bg-slate-50 p-4">
              <img
                src={preview}
                alt="Uploaded document preview"
                className="max-h-[350px] max-w-full rounded-lg object-contain"
              />
            </div>

            {image && (
              <p className="mt-3 break-all text-center text-xs text-slate-500">
                {image.name}
              </p>
            )}
          </div>
        )}

        {/* LANGUAGE SELECTION */}

        <div className="mt-7">
          <label className="mb-2 block text-sm font-semibold text-[#041936]">
            Select OCR Language
          </label>

          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            disabled={isProcessing}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-500 sm:max-w-sm"
          >
            <option value="eng+hin">Hindi + English</option>
            <option value="eng">English</option>
            <option value="hin">Hindi</option>
          </select>
        </div>

        {/* EXTRACT BUTTON */}

        <button
          onClick={handleExtract}
          disabled={!image || isProcessing}
          className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-[#041936] px-6 py-4 font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          {isProcessing ? (
            <>
              <Loader2 size={19} className="animate-spin" />
              Extracting Text...
            </>
          ) : (
            <>
              <ScanText size={19} />
              Extract Text
            </>
          )}
        </button>

        {isProcessing && (
          <div className="mt-5">
            <div className="h-2 overflow-hidden rounded-full bg-slate-100">
              <div className="h-full w-1/3 animate-pulse rounded-full bg-emerald-600" />
            </div>

            <p className="mt-2 text-center text-sm text-slate-500">
              OCR is processing your document. Please wait...
            </p>
          </div>
        )}
      </div>

      {/* EXTRACTED TEXT */}

      <div className="mt-6 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-7">

        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-bold text-[#041936]">
              Extracted Information
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              OCR recognized document text appears here.
            </p>
          </div>

          {activeRecord && (
            <span className="flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
              <CheckCircle2 size={15} />
              Saved to Database
            </span>
          )}
        </div>

        <textarea
          value={extractedText}
          onChange={(e) => setExtractedText(e.target.value)}
          placeholder="Extracted Hindi or English text will appear here..."
          className="min-h-[220px] w-full resize-y rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-7 text-slate-800 outline-none focus:border-emerald-500"
        />

        {activeRecord && (
          <p className="mt-2 text-xs text-slate-500">
            Editing this text does not automatically update the saved database record.
          </p>
        )}

        <div className="mt-4 flex flex-wrap gap-3">
          <button
            onClick={handleCopy}
            disabled={!extractedText.trim()}
            className="flex items-center gap-2 rounded-xl bg-[#041936] px-5 py-3 text-sm font-semibold text-white hover:bg-blue-900 disabled:opacity-50"
          >
            <Copy size={16} />
            Copy Text
          </button>

          <button
            onClick={handleClear}
            disabled={isProcessing}
            className="flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            <Trash2 size={16} />
            Clear
          </button>
        </div>
      </div>

      {/* OCR HISTORY */}

      <div className="mt-6 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-7">

        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-bold text-[#041936]">
              Previous OCR Records
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Your previously processed documents.
            </p>
          </div>

          <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-700">
            {records.length} Records
          </span>
        </div>

        {records.length === 0 ? (
          <div className="rounded-xl bg-slate-50 p-8 text-center">
            <FileText
              size={30}
              className="mx-auto mb-3 text-slate-400"
            />

            <p className="text-sm text-slate-500">
              No OCR records found. Upload your first document.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {records.map((record) => (
              <div
                key={record._id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-slate-100 p-4 sm:flex-row sm:items-center"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <div className="rounded-lg bg-blue-50 p-3 text-blue-700">
                    <FileText size={21} />
                  </div>

                  <div className="min-w-0">
                    <h3 className="break-all text-sm font-semibold text-[#041936]">
                      {record.originalName}
                    </h3>

                    <p className="mt-1 text-xs text-slate-500">
                      Language: {record.language}
                    </p>

                    <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                      <Clock size={13} />
                      {formatDate(record.createdAt)}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 gap-2">
                  <button
                    onClick={() => handleViewRecord(record)}
                    className="rounded-lg bg-blue-50 px-4 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                  >
                    View
                  </button>

                  <button
                    onClick={() => handleDelete(record._id)}
                    className="rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100"
                    title="Delete record"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <p className="mt-6 text-center text-xs leading-6 text-slate-400">
        eRakshak is an academic demonstration project.
        OCR output may contain recognition errors and is not
        official identity verification.
      </p>

    </div>
  );
}

export default OCRVerification;
