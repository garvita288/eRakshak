
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileText,
  ShieldCheck,
} from "lucide-react";

import API from "../api/axios";

import ComplaintCategory from "./ComplaintCategory";
import IncidentDetails from "./IncidentDetails";
import EvidenceUpload from "./EvidenceUpload";
import ComplainantDetails from "./ComplainantDetails";
import IdentityVerification from "./IdentityVerification";
import DigitalSignature from "./DigitalSignature";
import ReviewSubmit from "./ReviewSubmit";
import ComplaintSuccess from "./ComplaintSuccess";

const steps = [
  "Category",
  "Incident Details",
  "Evidence",
  "Complainant",
  "Identity",
  "Signature",
  "Review",
];

// --------------------------------------------------
// USER HELPER
// --------------------------------------------------

const getCurrentUser = () => {
  try {
    return JSON.parse(
      localStorage.getItem("erakshakCurrentUser") || "null"
    );
  } catch {
    return null;
  }
};

// --------------------------------------------------
// DEFAULT VALUES
// --------------------------------------------------

const defaultCategory = {
  categoryId: "",
  categoryKey: "",
  category: "",
  subcategoryId: "",
  subcategoryKey: "",
  subcategory: "",
  otherSubcategory: "",
};

const defaultIncident = {
  date: "",
  time: "",
  state: "",
  district: "",
  area: "",
  pincode: "",
  address: "",
  description: "",
};

const defaultComplainant = {
  onBehalf: false,
  name: "",
  mobile: "",
  email: "",
  address: "",
  victimName: "",
  victimMobile: "",
};

// --------------------------------------------------
// MAIN COMPONENT
// --------------------------------------------------

function FileNewFIR({ onBack }) {
  const navigate = useNavigate();

  const [currentStep, setCurrentStep] = useState(0);

  const [category, setCategory] = useState(defaultCategory);
  const [incident, setIncident] = useState(defaultIncident);
  const [complainant, setComplainant] = useState(
    defaultComplainant
  );

  const [files, setFiles] = useState([]);
  const [evidenceNames, setEvidenceNames] = useState([]);

  // OCR / IDENTITY VERIFICATION
  const [verified, setVerified] = useState(false);
  const [ocrRecord, setOcrRecord] = useState(null);

  // DECLARATION CHECKBOX
  const [signed, setSigned] = useState(false);

  const [submittedComplaint, setSubmittedComplaint] =
    useState(null);

  const [error, setError] = useState("");
  const [draftNotice, setDraftNotice] = useState("");

  const [saveStatus, setSaveStatus] = useState(
    "Loading saved draft..."
  );

  const [hadSavedEvidence, setHadSavedEvidence] =
    useState(false);

  const [draftLoaded, setDraftLoaded] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [submissionCompleted, setSubmissionCompleted] =
    useState(false);

  // --------------------------------------------------
  // LOAD FIR DRAFT FROM MONGODB
  // --------------------------------------------------

  useEffect(() => {
    let isMounted = true;

    const loadDraft = async () => {
      try {
        const response = await API.get("/fir/draft");
        const draft = response.data?.draft;

        if (!isMounted) return;

        if (draft) {
          setCurrentStep(
            Math.min(
              Math.max(Number(draft.currentStep) || 0, 0),
              steps.length - 1
            )
          );

          setCategory({
            ...defaultCategory,
            ...(draft.category || {}),
          });

          setIncident({
            ...defaultIncident,
            ...(draft.incident || {}),
          });

          setComplainant({
            ...defaultComplainant,
            ...(draft.complainant || {}),
          });

          const savedNames = Array.isArray(
            draft.evidenceNames
          )
            ? draft.evidenceNames
            : [];

          setEvidenceNames(savedNames);
          setHadSavedEvidence(savedNames.length > 0);

          setDraftNotice(
            "Your previous complaint draft has been restored. You can continue from where you left off."
          );

          setSaveStatus("Draft restored");

          // RESTORE COMMITTED OCR RECORD
          const savedOCRRecordId =
            draft.ocrDraft?.savedRecordId;

          if (savedOCRRecordId) {
            try {
              const ocrResponse = await API.get(
                `/ocr/${savedOCRRecordId}`
              );

              if (
                isMounted &&
                ocrResponse.data?.success &&
                ocrResponse.data?.record
              ) {
                setOcrRecord(ocrResponse.data.record);
                setVerified(true);
              }
            } catch (ocrError) {
              console.error(
                "Unable to restore committed OCR record:",
                ocrError
              );

              if (isMounted) {
                setOcrRecord(null);
                setVerified(false);
              }
            }
          }
        } else {
          setSaveStatus("No saved draft");
        }

        // DECLARATION MUST BE ACCEPTED AGAIN
        // AFTER REFRESH.
        setSigned(false);
      } catch (loadError) {
        console.error(
          "Unable to load FIR draft:",
          loadError
        );

        if (isMounted) {
          setSaveStatus("Unable to load saved draft");
        }
      } finally {
        if (isMounted) {
          setDraftLoaded(true);
        }
      }
    };

    loadDraft();

    return () => {
      isMounted = false;
    };
  }, []);

  // --------------------------------------------------
  // AUTO SAVE FIR DRAFT TO MONGODB
  // --------------------------------------------------

  useEffect(() => {
    if (
      !draftLoaded ||
      submittedComplaint ||
      submissionCompleted
    ) {
      return;
    }

    const timeoutId = window.setTimeout(async () => {
      try {
        setSaveStatus("Saving draft...");

        const draftData = {
          currentStep,
          category,
          incident,
          complainant,
          evidenceNames,
          status: "draft",
        };

        await API.put("/fir/draft", draftData);

        setSaveStatus("Draft saved");
      } catch (saveError) {
        console.error(
          "Unable to save FIR draft:",
          saveError
        );

        setSaveStatus("Unable to save draft");
      }
    }, 700);

    return () => window.clearTimeout(timeoutId);
  }, [
    draftLoaded,
    currentStep,
    category,
    incident,
    complainant,
    evidenceNames,
    submittedComplaint,
    submissionCompleted,
  ]);

  // --------------------------------------------------
  // EVIDENCE FILES
  // --------------------------------------------------

  const handleFilesChange = (selectedFiles) => {
    const updatedFiles = Array.from(
      selectedFiles || []
    );

    setFiles(updatedFiles);

    setEvidenceNames(
      updatedFiles.map((file) => file.name)
    );

    setHadSavedEvidence(false);
  };

  // --------------------------------------------------
  // OCR / IDENTITY VERIFICATION
  // --------------------------------------------------

  const handleVerificationChange = (value) => {
    setVerified(value);

    if (!value) {
      setOcrRecord(null);
    }
  };

  // --------------------------------------------------
  // VALIDATE CURRENT STEP
  // --------------------------------------------------

  const validateStep = () => {
    setError("");

    // CATEGORY
    if (currentStep === 0) {
      if (
        !category.category ||
        !category.subcategory
      ) {
        setError(
          "Please select a complaint category and type."
        );
        return false;
      }

      if (
        category.subcategoryKey === "other" &&
        !category.otherSubcategory?.trim()
      ) {
        setError("Please describe your complaint.");
        return false;
      }
    }

    // INCIDENT DETAILS
    if (currentStep === 1) {
      const requiredFields = [
        incident.date,
        incident.time,
        incident.state,
        incident.district,
        incident.area,
        incident.pincode,
        incident.address,
        incident.description,
      ];

      if (
        requiredFields.some(
          (value) => !String(value || "").trim()
        )
      ) {
        setError(
          "Please complete all required incident details."
        );
        return false;
      }

      if (!/^\d{6}$/.test(incident.pincode)) {
        setError(
          "Please enter a valid 6-digit PIN code."
        );
        return false;
      }
    }

    // COMPLAINANT DETAILS
    if (currentStep === 3) {
      if (
        !complainant.name.trim() ||
        !complainant.mobile.trim() ||
        !complainant.address.trim()
      ) {
        setError(
          "Please complete the required complainant details."
        );
        return false;
      }

      if (!/^\d{10}$/.test(complainant.mobile)) {
        setError(
          "Please enter a valid 10-digit mobile number."
        );
        return false;
      }

      if (
        complainant.email &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
          complainant.email
        )
      ) {
        setError("Please enter a valid email address.");
        return false;
      }

      if (
        complainant.onBehalf &&
        !complainant.victimName.trim()
      ) {
        setError("Please enter the victim's name.");
        return false;
      }
    }

    // IDENTITY VERIFICATION
    if (currentStep === 4 && !verified) {
      setError(
        "Please upload your document and extract its text before continuing."
      );
      return false;
    }

    // DECLARATION CHECKBOX
    if (currentStep === 5 && !signed) {
      setError(
        "Please accept the declaration checkbox before continuing."
      );
      return false;
    }

    return true;
  };

  // --------------------------------------------------
  // NEXT STEP
  // --------------------------------------------------

  const handleNext = async () => {
    if (!validateStep() || isSubmitting) return;

    // COMMIT OCR WHEN CONTINUE IS CLICKED
    // ON IDENTITY STEP.
    if (currentStep === 4) {
      try {
        setError("");
        setIsSubmitting(true);

        const response = await API.post("/ocr/commit");

        if (
          !response.data?.success ||
          !response.data?.record?._id
        ) {
          throw new Error(
            response.data?.message ||
              "Unable to save OCR record."
          );
        }

        const savedRecord = response.data.record;

        setOcrRecord(savedRecord);
        setVerified(true);
      } catch (err) {
        console.error("OCR commit error:", err);

        setError(
          err.response?.data?.message ||
            err.message ||
            "Unable to save identity verification. Please try again."
        );

        setVerified(false);
        setOcrRecord(null);
        return;
      } finally {
        setIsSubmitting(false);
      }
    }

    setCurrentStep((previous) =>
      Math.min(previous + 1, steps.length - 1)
    );

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // --------------------------------------------------
  // PREVIOUS STEP
  // --------------------------------------------------

  const handlePrevious = () => {
    setError("");

    setCurrentStep((previous) =>
      Math.max(previous - 1, 0)
    );

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // --------------------------------------------------
  // SUBMIT COMPLAINT TO MONGODB
  // --------------------------------------------------

  const handleSubmit = async () => {
    if (isSubmitting || submissionCompleted) {
      return;
    }

    const currentUser = getCurrentUser();

    if (
      !currentUser?.userId &&
      !currentUser?._id &&
      !currentUser?.id
    ) {
      setError(
        "Please login before submitting a complaint."
      );
      return;
    }

    if (!verified || !ocrRecord?._id || !signed) {
      setError(
        "Please complete identity verification and accept the declaration before submitting."
      );
      return;
    }

    if (
      category.subcategoryKey === "other" &&
      !category.otherSubcategory?.trim()
    ) {
      setError("Please describe your complaint.");
      setCurrentStep(0);
      return;
    }

    // EVIDENCE FILES MUST BE RE-UPLOADED
    // IF RESTORED FROM A DRAFT.
    if (hadSavedEvidence && files.length === 0) {
      setError(
        "Please re-upload your evidence files before submitting your complaint."
      );
      setCurrentStep(2);
      return;
    }

    setError("");
    setIsSubmitting(true);

    try {
      // CREATE FORMDATA
      const formData = new FormData();

      formData.append(
        "category",
        JSON.stringify(category)
      );

      formData.append(
        "incident",
        JSON.stringify(incident)
      );

      formData.append(
        "complainant",
        JSON.stringify(complainant)
      );

      // IDENTITY VERIFICATION AND DECLARATION
      formData.append("verified", "true");

      // This is the accepted declaration checkbox,
      // not a cryptographically verified digital signature.
      formData.append("signed", "true");

      formData.append(
        "identityVerification",
        JSON.stringify({
          verified: true,
          ocrRecordId: ocrRecord._id,
        })
      );

      // APPEND ACTUAL EVIDENCE FILES
      files.forEach((file) => {
        formData.append("evidence", file);
      });

      // SUBMIT MULTIPART REQUEST
      const response = await API.post(
        "/complaints",
        formData
      );

      const savedComplaint =
        response.data?.complaint ||
        response.data?.data;

      if (
        !response.data?.success ||
        !savedComplaint
      ) {
        throw new Error(
          response.data?.message ||
            "Complaint submission failed."
        );
      }

      // STOP AUTOSAVE AFTER SUCCESSFUL SUBMISSION
      setSubmissionCompleted(true);

      // DELETE ONLY FIR DRAFT
      try {
        await API.delete("/fir/draft");
        setSaveStatus("Complaint submitted successfully");
      } catch (draftError) {
        console.error(
          "Unable to delete submitted draft:",
          draftError
        );

        setSaveStatus("Complaint submitted successfully");
      }

      // SUCCESS PAGE DATA
      setSubmittedComplaint({
        ...savedComplaint,

        category:
          savedComplaint.category ||
          category,

        complaintNo:
          savedComplaint.complaintNo ||
          savedComplaint.firNumber ||
          savedComplaint._id,

        submittedAt:
          savedComplaint.submittedAt ||
          savedComplaint.createdAt ||
          new Date().toISOString(),

        status:
          savedComplaint.status || "Submitted",
      });

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    } catch (submitError) {
      console.error(
        "Unable to submit complaint:",
        submitError
      );

      setError(
        submitError.response?.data?.message ||
          submitError.message ||
          "Unable to submit your complaint. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // --------------------------------------------------
  // START A NEW APPLICATION
  // --------------------------------------------------

  const handleStartNewApplication = () => {
    setSubmittedComplaint(null);
    setSubmissionCompleted(false);

    setCurrentStep(0);

    setCategory({ ...defaultCategory });
    setIncident({ ...defaultIncident });
    setComplainant({ ...defaultComplainant });

    setFiles([]);
    setEvidenceNames([]);

    setVerified(false);
    setOcrRecord(null);
    setSigned(false);

    setHadSavedEvidence(false);
    setDraftNotice("");
    setError("");

    setSaveStatus("Ready for a new application");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // --------------------------------------------------
  // SUCCESS PAGE
  // --------------------------------------------------

  if (submittedComplaint) {
    return (
      <ComplaintSuccess
        complaint={submittedComplaint}
        onBack={handleStartNewApplication}
      />
    );
  }

  // --------------------------------------------------
  // RENDER CURRENT STEP
  // --------------------------------------------------

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 0:
        return (
          <ComplaintCategory
            value={category}
            onChange={setCategory}
          />
        );

      case 1:
        return (
          <IncidentDetails
            details={incident}
            onChange={setIncident}
          />
        );

      case 2:
        return (
          <EvidenceUpload
            files={files}
            onChange={handleFilesChange}
          />
        );

      case 3:
        return (
          <ComplainantDetails
            details={complainant}
            onChange={setComplainant}
          />
        );

      case 4:
        return (
          <IdentityVerification
            verified={verified}
            onChange={handleVerificationChange}
          />
        );

      case 5:
        return (
          <DigitalSignature
            signed={signed}
            onChange={setSigned}
          />
        );

      case 6:
        return (
          <ReviewSubmit
            data={{
              category,
              incident,
              complainant,
              files,
              evidence: files,
              verified,
              signed,
              ocrRecord,
            }}
            onSubmit={handleSubmit}
            isSubmitting={isSubmitting}
          />
        );

      default:
        return null;
    }
  };

  // --------------------------------------------------
  // MAIN UI
  // --------------------------------------------------

  return (
    <section className="mx-auto w-full max-w-5xl">
      <div className="mb-7">
        <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">
          CITIZEN PORTAL / NEW APPLICATION
        </p>

        <h1 className="mt-2 text-2xl font-bold text-[#041936] sm:text-3xl">
          File New FIR
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Complete the following steps to submit your complaint.
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-500">
            {saveStatus}
          </span>
        </div>
      </div>

      {/* RESTORED DRAFT MESSAGE */}

      {draftNotice && (
        <div className="mb-5 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <div className="flex items-start justify-between gap-3">
            <p>{draftNotice}</p>

            <button
              type="button"
              onClick={() => setDraftNotice("")}
              className="shrink-0 font-semibold text-emerald-700 hover:text-emerald-900"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* EVIDENCE RESTORE NOTICE */}

      {hadSavedEvidence && (
        <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Your previous draft had selected evidence files.
          Please upload those files again in the Evidence step.
        </div>
      )}

      {/* WAIT WHILE DRAFT LOADS */}

      {!draftLoaded ? (
        <div className="rounded-2xl border border-slate-100 bg-white p-8 text-center text-sm text-slate-500 shadow-sm">
          Loading your saved complaint...
        </div>
      ) : (
        <>
          {/* PROGRESS */}

          <div className="mb-6 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-2">
              <p className="text-sm font-semibold text-[#041936]">
                Application Progress
              </p>

              <p className="text-xs font-semibold text-emerald-700">
                Step {currentStep + 1} of {steps.length}
              </p>
            </div>

            <div className="h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                style={{
                  width: `${
                    ((currentStep + 1) / steps.length) * 100
                  }%`,
                }}
              />
            </div>

            <div className="mt-5 grid grid-cols-4 gap-3 sm:grid-cols-7">
              {steps.map((step, index) => (
                <div
                  key={step}
                  className="flex flex-col items-center gap-2 text-center"
                >
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
                      index < currentStep
                        ? "bg-emerald-600 text-white"
                        : index === currentStep
                        ? "bg-[#041936] text-white"
                        : "bg-slate-100 text-slate-400"
                    }`}
                  >
                    {index < currentStep ? (
                      <CheckCircle2 size={17} />
                    ) : (
                      index + 1
                    )}
                  </div>

                  <span
                    className={`text-[10px] leading-4 sm:text-xs ${
                      index === currentStep
                        ? "font-bold text-[#041936]"
                        : "text-slate-400"
                    }`}
                  >
                    {step}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* FORM CONTENT */}

          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-6 flex items-center gap-3 border-b border-slate-100 pb-5">
              <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                {currentStep === 4 || currentStep === 5 ? (
                  <ShieldCheck size={22} />
                ) : (
                  <FileText size={22} />
                )}
              </div>

              <div>
                <h2 className="font-bold text-[#041936]">
                  {steps[currentStep]}
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Step {currentStep + 1} of {steps.length}
                </p>
              </div>
            </div>

            {renderCurrentStep()}

            {error && (
              <div className="mt-5 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            {/* NAVIGATION */}

            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
              <button
                type="button"
                onClick={() => {
                  if (currentStep === 0) {
                    if (onBack) {
                      onBack();
                    } else {
                      navigate("/dashboard");
                    }
                  } else {
                    handlePrevious();
                  }
                }}
                disabled={isSubmitting}
                className="flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ArrowLeft size={17} />

                {currentStep === 0
                  ? "Back to Dashboard"
                  : "Previous"}
              </button>

              {currentStep < steps.length - 1 && (
                <button
                  type="button"
                  onClick={handleNext}
                  disabled={isSubmitting}
                  className="flex items-center gap-2 rounded-xl bg-[#041936] px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSubmitting && currentStep === 4
                    ? "Saving..."
                    : "Continue"}

                  <ArrowRight size={17} />
                </button>
              )}
            </div>
          </div>

          <p className="mt-5 text-center text-xs leading-5 text-slate-400">
            eRakshak is an academic demonstration project.
            Submission here does not register an official
            police FIR.
          </p>
        </>
      )}
    </section>
  );
}

export default FileNewFIR;
