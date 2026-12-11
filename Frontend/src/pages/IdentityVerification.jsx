
import React, { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Upload,
  FileText,
  CheckCircle2,
  AlertTriangle,
  Trash2,
  Printer,
  ShieldCheck,
  Loader2,
} from "lucide-react";
import API from "../api/axios";

const initialApplicant = {
  name: "",
  dob: "",
  docType: "",
  docNumber: "",
  address: "",
};

const normalize = (value = "") =>
  value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/g, "");

const formatDate = (value) => {
  if (!value) return "";
  const [year, month, day] = value.split("-");
  return `${day}/${month}/${year}`;
};

const findNameLine = (text, name) => {
  const lines = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const target = normalize(name);

  if (!target) return "";

  const direct = lines.find((line) => normalize(line).includes(target));
  if (direct) return direct;

  for (let i = 0; i < lines.length - 1; i++) {
    const combined = `${lines[i]} ${lines[i + 1]}`;
    if (normalize(combined).includes(target)) return combined;
  }

  return "";
};

const detectDob = (text, isoDate) => {
  if (!isoDate) {
    return {
      matched: false,
      detected: "Date of birth not provided",
    };
  }

  const [year, month, day] = isoDate.split("-");

  const variants = [
    `${day}/${month}/${year}`,
    `${day}-${month}-${year}`,
    `${year}-${month}-${day}`,
    `${day}.${month}.${year}`,
    `${month}/${day}/${year}`,
  ];

  const escaped = variants.map((value) =>
    value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  );

  const pattern = new RegExp(
    `(^|[^0-9])(${escaped.join("|")})(?=$|[^0-9])`,
    "i"
  );

  const match = pattern.exec(text);

  if (!match) {
    return {
      matched: false,
      detected: "Exact date not found in OCR text",
    };
  }

  const context = text.slice(
    Math.max(0, match.index - 100),
    Math.min(text.length, match.index + match[0].length + 100)
  );

  const dobLabel =
    /\b(dob|date\s*of\s*birth|birth\s*date|date\s*birth)\b|जन्म\s*तिथि|जन्मतिथि/i;

  if (dobLabel.test(context)) {
    return {
      matched: true,
      detected: `${match[2]} (near DOB label)`,
    };
  }

  return {
    matched: false,
    detected: `${match[2]} found, but DOB label not found nearby`,
  };
};

function IdentityVerification({ onChange, verified }) {
  const [step, setStep] = useState(1);
  const [applicant, setApplicant] = useState(initialApplicant);

  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [language, setLanguage] = useState("eng+hin");

  const [extractedText, setExtractedText] = useState("");
  const [comparisonRows, setComparisonRows] = useState([]);
  const [overallMatch, setOverallMatch] = useState(false);

  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const API_BASE = (API.defaults.baseURL || "http://localhost:5000/api")
    .replace(/\/api\/?$/, "")
    .replace(/\/$/, "");

  // Restore temporary OCR draft from MongoDB
  useEffect(() => {
    let active = true;

    const loadDraft = async () => {
      try {
        const response = await API.get("/ocr/draft");
        const draft = response.data?.ocrDraft;

        if (!active || !draft) return;

        if (draft.applicantDetails) {
          setApplicant({
            ...initialApplicant,
            ...draft.applicantDetails,
          });
        }

        if (draft.language) {
          setLanguage(draft.language);
        }

        if (draft.extractedText) {
          setExtractedText(draft.extractedText);
        }

        if (draft.imagePath) {
          const imagePath = draft.imagePath.startsWith("http")
            ? draft.imagePath
            : `${API_BASE}/${draft.imagePath.replace(/^\/+/, "")}`;

          setPreview(imagePath);
        }

        if (draft.extracted && draft.extractedText) {
          setStep(3);
          setMessage("Previous OCR extraction restored.");
          buildComparison(draft.extractedText, draft.applicantDetails || initialApplicant);
          onChange?.(true);
        } else if (draft.imagePath) {
          setStep(2);
        }
      } catch (err) {
        console.error("OCR draft restore error:", err);
      }
    };

    loadDraft();

    return () => {
      active = false;
    };
  }, []);

  const updateApplicant = (event) => {
    const { name, value } = event.target;

    setApplicant((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const saveApplicantDetails = async (
    details = applicant,
    comparisonResult = undefined
  ) => {
    await API.put("/ocr/draft/details", {
      applicantDetails: details,
      ...(comparisonResult ? { comparisonResult } : {}),
    });
  };

  const goToUpload = async (event) => {
    event.preventDefault();
    setError("");

    if (!applicant.name.trim() || !applicant.dob || !applicant.docType) {
      setError("Please fill all required applicant details.");
      return;
    }

    try {
      setLoading(true);
      await saveApplicantDetails();
      setStep(2);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to save applicant details."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];

    setError("");
    setSelectedFile(null);

    if (!file) return;

    if (!["image/jpeg", "image/png"].includes(file.type)) {
      setError("Only JPG and PNG images are allowed.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("File size must be less than 5 MB.");
      event.target.value = "";
      return;
    }

    setSelectedFile(file);
    setPreview(URL.createObjectURL(file));
    setExtractedText("");
    setComparisonRows([]);
    onChange?.(false);
  };

  const uploadDocument = async () => {
    if (!selectedFile) {
      setError("Please select an identity document first.");
      return false;
    }

    const formData = new FormData();
    formData.append("image", selectedFile);

    const response = await API.post("/ocr/draft/upload", formData);

    return response.data;
  };

  const buildComparison = (text, details = applicant) => {
    const nameLine = findNameLine(text, details.name);
    const dobResult = detectDob(text, details.dob);

    const docNumberFound = details.docNumber
      ? normalize(text).includes(normalize(details.docNumber))
      : false;

    const addressFound = details.address
      ? normalize(text).includes(normalize(details.address))
      : false;

    const rows = [
      {
        label: "Full name",
        entered: details.name || "—",
        detected: nameLine || "Not found in OCR text",
        status: nameLine ? "Matched" : "Review",
        ok: Boolean(nameLine),
      },
      {
        label: "Date of birth",
        entered: formatDate(details.dob),
        detected: dobResult.detected,
        status: dobResult.matched ? "Matched" : "Review",
        ok: dobResult.matched,
      },
      {
        label: "Document number",
        entered: details.docNumber || "Not provided",
        detected: details.docNumber
          ? docNumberFound
            ? "Exact number detected"
            : "Number not detected"
          : "—",
        status: !details.docNumber
          ? "Skipped"
          : docNumberFound
            ? "Matched"
            : "Review",
        ok: !details.docNumber ? null : docNumberFound,
      },
      {
        label: "Address",
        entered: details.address || "Not provided",
        detected: details.address
          ? addressFound
            ? "Entered address text detected"
            : "Address not detected"
          : "—",
        status: !details.address
          ? "Skipped"
          : addressFound
            ? "Matched"
            : "Review",
        ok: !details.address ? null : addressFound,
      },
    ];

    setComparisonRows(rows);

    const requiredRows = rows.filter(
      (row) => row.label === "Full name" || row.label === "Date of birth"
    );

    const matched = requiredRows.every((row) => row.ok === true);
    setOverallMatch(matched);

    return {
      rows,
      overallMatch: matched,
    };
  };

  const runOCR = async () => {
    setError("");
    setLoading(true);
    setProgress(20);
    setMessage("Uploading document...");

    try {
      await saveApplicantDetails();

      if (selectedFile) {
        await uploadDocument();
      }

      setProgress(45);
      setMessage("Extracting text from document...");

      const response = await API.post("/ocr/draft/extract", {
        language,
      });

      const draft = response.data?.ocrDraft;
      const text =
        draft?.extractedText ||
        response.data?.extractedText ||
        "";

      if (!text.trim()) {
        throw new Error("No text detected. Please upload a clearer image.");
      }

      setExtractedText(text);

      const comparison = buildComparison(text, applicant);

      // Persist the comparison report with the applicant details.
      await saveApplicantDetails(applicant, comparison);

      setProgress(100);
      setMessage("OCR completed. Please review the comparison report.");
      setStep(3);

      // This means OCR is ready, not that the identity is officially verified.
      onChange?.(true);
    } catch (err) {
      setProgress(0);
      setMessage("");
      setError(
        err.response?.data?.message ||
          err.message ||
          "OCR extraction failed."
      );
      onChange?.(false);
    } finally {
      setLoading(false);
    }
  };

  const removeDocument = async () => {
    try {
      setLoading(true);
      await API.delete("/ocr/draft");

      setApplicant(initialApplicant);
      setSelectedFile(null);
      setPreview("");
      setExtractedText("");
      setComparisonRows([]);
      setOverallMatch(false);
      setStep(1);
      setProgress(0);
      setMessage("");
      setError("");

      onChange?.(false);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to remove OCR document."
      );
    } finally {
      setLoading(false);
    }
  };

  const startOver = async () => {
    await removeDocument();
  };

  const printReport = () => {
    window.print();
  };

  const goBack = () => {
    setError("");
    setStep((previous) => Math.max(1, previous - 1));
  };

  const goForward = () => {
    setError("");
    setStep((previous) => Math.min(3, previous + 1));
  };

  return (
    <div className="w-full space-y-6 text-[#182b3d]">
      {/* Intro */}
      <div>
        <div className="flex items-center gap-2 text-sm font-semibold text-blue-700">
          <ShieldCheck size={18} />
          eRakshak · Identity Verification
        </div>

        <h2 className="mt-2 text-2xl font-bold text-[#10243a]">
          Identity verification
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Enter applicant details, upload an identity document and compare
          the information detected using OCR.
        </p>
      </div>

      {/* Internal progress steps */}
      <div className="grid grid-cols-3 gap-2">
        {[
          "Applicant details",
          "Upload document",
          "Match results",
        ].map((label, index) => {
          const number = index + 1;
          const active = step === number;
          const done = step > number;

          return (
            <div
              key={label}
              className={`rounded-lg px-2 py-3 text-center text-xs font-bold sm:text-sm ${
                active
                  ? "bg-blue-100 text-blue-800"
                  : done
                    ? "bg-green-100 text-green-800"
                    : "bg-slate-100 text-slate-500"
              }`}
            >
              {done ? "✓ " : `0${number} `}
              {label}
            </div>
          );
        })}
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertTriangle size={18} className="shrink-0" />
          {error}
        </div>
      )}

      {/* STEP 1: Applicant details */}
      {step === 1 && (
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h3 className="text-lg font-bold">Applicant information</h3>

          <p className="mb-5 mt-1 text-sm text-slate-500">
            Enter the details exactly as they appear on the identity document.
          </p>

          <form onSubmit={goToUpload} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold">
                Full name *
              </label>
              <input
                name="name"
                value={applicant.name}
                onChange={updateApplicant}
                required
                placeholder="e.g. Rahul Sharma"
                className="w-full rounded-lg border border-slate-300 px-3 py-3 outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Date of birth *
              </label>
              <input
                type="date"
                name="dob"
                value={applicant.dob}
                onChange={updateApplicant}
                required
                className="w-full rounded-lg border border-slate-300 px-3 py-3 outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Document type *
              </label>
              <select
                name="docType"
                value={applicant.docType}
                onChange={updateApplicant}
                required
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-3 outline-none focus:border-blue-600"
              >
                <option value="">Select document</option>
                <option value="Aadhaar Card">Aadhaar Card</option>
                <option value="Driving Licence">Driving Licence</option>
                <option value="Voter ID">Voter ID</option>
                <option value="PAN Card">PAN Card</option>
                <option value="Other identity document">
                  Other identity document
                </option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Document number (optional)
              </label>
              <input
                name="docNumber"
                value={applicant.docNumber}
                onChange={updateApplicant}
                placeholder="Enter document number"
                className="w-full rounded-lg border border-slate-300 px-3 py-3 outline-none focus:border-blue-600"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-2 block text-sm font-semibold">
                Address (optional)
              </label>
              <input
                name="address"
                value={applicant.address}
                onChange={updateApplicant}
                placeholder="Enter address as printed on document"
                className="w-full rounded-lg border border-slate-300 px-3 py-3 outline-none focus:border-blue-600"
              />
            </div>

            <div className="flex justify-end pt-3 sm:col-span-2">
              <button
                type="submit"
                disabled={loading}
                className="flex items-center gap-2 rounded-lg bg-[#1769aa] px-5 py-3 text-sm font-bold text-white hover:bg-blue-800 disabled:opacity-50"
              >
                Continue to upload <ArrowRight size={17} />
              </button>
            </div>
          </form>
        </section>
      )}

      {/* STEP 2: Upload */}
      {step === 2 && (
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h3 className="text-lg font-bold">Upload identity document</h3>

          <p className="mb-5 mt-1 text-sm text-slate-500">
            Choose a clear, upright image with readable text.
          </p>

          <div className="rounded-xl border-2 border-dashed border-blue-200 bg-blue-50/50 p-6 text-center">
            <Upload className="mx-auto mb-3 text-blue-600" size={34} />

            <p className="font-semibold">Choose document image</p>
            <p className="mt-1 text-xs text-slate-500">
              JPG or PNG · Maximum size 5 MB
            </p>

            <input
              type="file"
              accept="image/png,image/jpeg"
              onChange={handleFileChange}
              className="mx-auto mt-4 block max-w-full text-sm"
            />

            {preview && (
              <div className="mt-5">
                <img
                  src={preview}
                  alt="Selected identity document"
                  className="mx-auto max-h-64 max-w-full rounded-lg border border-slate-200 bg-white object-contain"
                />

                <p className="mt-2 text-xs text-slate-500">
                  {selectedFile?.name || "Previously uploaded document"}
                </p>
              </div>
            )}
          </div>

          <div className="mt-5">
            <label className="mb-2 block text-sm font-semibold">
              OCR language
            </label>

            <select
              value={language}
              onChange={(event) => setLanguage(event.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-3 sm:max-w-xs"
            >
              <option value="eng">English</option>
              <option value="hin">Hindi</option>
              <option value="eng+hin">English + Hindi</option>
            </select>
          </div>

          {message && (
            <p className="mt-3 text-sm text-slate-600">{message}</p>
          )}

          <div className="mt-6 flex flex-col-reverse justify-between gap-3 sm:flex-row">
            <button
              type="button"
              onClick={goBack}
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded-lg bg-slate-100 px-5 py-3 text-sm font-bold text-slate-700"
            >
              <ArrowLeft size={17} /> Back
            </button>

            <button
              type="button"
              onClick={runOCR}
              disabled={loading || (!selectedFile && !preview)}
              className="flex items-center justify-center gap-2 rounded-lg bg-[#1769aa] px-5 py-3 text-sm font-bold text-white disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  Extract text & compare <ArrowRight size={17} />
                </>
              )}
            </button>
          </div>

          <p className="mt-5 text-xs leading-5 text-slate-500">
            Use sample documents while testing. OCR text matching does not
            establish that a document is genuine or officially verified.
          </p>
        </section>
      )}

      {/* STEP 3: Results */}
      {step === 3 && (
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h3 className="text-lg font-bold">OCR verification report</h3>

          <p className="mb-5 mt-1 text-sm text-slate-500">
            Comparison of applicant information with the text detected in
            the uploaded image.
          </p>

          <div className="mb-4 h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-blue-600 transition-all"
              style={{ width: `${progress || 100}%` }}
            />
          </div>

          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <p className="text-sm text-slate-600">
              {message || "OCR extraction completed."}
            </p>

            <span
              className={`w-fit rounded-full px-3 py-2 text-xs font-bold ${
                overallMatch
                  ? "bg-green-100 text-green-800"
                  : "bg-red-100 text-red-800"
              }`}
            >
              {overallMatch
                ? "Required fields matched"
                : "Mismatch / manual review"}
            </span>
          </div>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[650px] border-collapse text-left text-sm">
              <thead>
                <tr className="bg-slate-50 text-xs uppercase text-slate-500">
                  <th className="p-3">Field</th>
                  <th className="p-3">Entered</th>
                  <th className="p-3">OCR detected</th>
                  <th className="p-3">Result</th>
                </tr>
              </thead>

              <tbody>
                {comparisonRows.map((row) => (
                  <tr key={row.label} className="border-b border-slate-100">
                    <td className="p-3 font-semibold">{row.label}</td>
                    <td className="p-3">{row.entered}</td>
                    <td className="p-3">{row.detected}</td>
                    <td className="p-3">
                      {row.status === "Skipped" ? (
                        <span className="text-slate-500">Skipped</span>
                      ) : row.ok ? (
                        <span className="flex items-center gap-1 font-semibold text-green-700">
                          <CheckCircle2 size={15} /> Matched
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 font-semibold text-red-700">
                          <AlertTriangle size={15} /> Review
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <details className="mt-5">
            <summary className="cursor-pointer font-semibold text-sm">
              View complete extracted OCR text
            </summary>

            <pre className="mt-3 max-h-60 overflow-auto whitespace-pre-wrap break-words rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs">
              {extractedText || "No text detected."}
            </pre>
          </details>

          <div className="mt-5 rounded-lg border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-900">
            <strong>Important:</strong> A text match is not proof that an
            identity document is genuine. OCR may misread characters, and
            edited documents may contain matching text. This is an
            OCR-based comparison, not an official police, UIDAI or
            government verification.
          </div>

          <div className="mt-6 flex flex-col justify-between gap-3 sm:flex-row">
            <button
              type="button"
              onClick={startOver}
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded-lg bg-slate-100 px-5 py-3 text-sm font-bold text-slate-700"
            >
              <Trash2 size={17} /> Start new verification
            </button>

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={printReport}
                className="flex items-center justify-center gap-2 rounded-lg bg-slate-100 px-5 py-3 text-sm font-bold text-slate-700"
              >
                <Printer size={17} /> Print report
              </button>

              <button
                type="button"
                onClick={() => setStep(2)}
                className="flex items-center justify-center gap-2 rounded-lg bg-[#1769aa] px-5 py-3 text-sm font-bold text-white"
              >
                <FileText size={17} /> Review document
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

export default IdentityVerification;
