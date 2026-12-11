
import React from "react";
import {
  UserPlus,
  FileText,
  Search,
  CheckCircle,
  ArrowRight,
} from "lucide-react";

const steps = [
  {
    number: "01",
    icon: UserPlus,
    title: "Create an Account",
    description:
      "Register yourself on the eRakshak portal using your basic details to access digital police services securely.",
  },
  {
    number: "02",
    icon: FileText,
    title: "Submit a Complaint",
    description:
      "Choose the appropriate complaint category, provide incident details, and upload relevant documents or evidence.",
  },
  {
    number: "03",
    icon: Search,
    title: "Track Your Complaint",
    description:
      "Receive a unique reference number and use it to check the progress and status of your submitted complaint.",
  },
  {
    number: "04",
    icon: CheckCircle,
    title: "Get Updates",
    description:
      "Stay informed about complaint progress and updates through the eRakshak digital platform.",
  },
];

function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="bg-white px-5 pt-6 pb-12 sm:px-8 lg:px-12"
    >
      <div className="mx-auto max-w-6xl">

        {/* Section Heading */}
        <div className="mb-8 text-center">
          <span className="inline-block rounded-full bg-blue-900/12 text-blue-800 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider ">
            Simple Process
          </span>

          <h2 className="mt-3 text-3xl font-bold text-slate-900 sm:text-4xl">
            How It <span className="text-blue-900/100">Works</span>
          </h2>

          <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
            Getting access to police services is now easier than ever.
            Follow these simple steps to get started with eRakshak.
          </p>
        </div>

        {/* Steps */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => {
            const Icon = step.icon;

            return (
              <div
                key={step.number}
                className="group relative rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-emerald-300 hover:shadow-md"
              >
                {/* Number and Icon */}
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-blue-900/100 transition-colors duration-300 group-hover:bg-emerald-600 group-hover:text-white">
                    <Icon size={21} />
                  </div>

                  <span className="text-2xl font-extrabold text-blue-100  ">
                    {step.number}
                  </span>
                </div>

                {/* Content */}
                <h3 className="text-base font-bold text-slate-900">
                  {step.title}
                </h3>

                <p className="mt-2 text-xs leading-5 text-slate-600">
                  {step.description}
                </p>

                {/* Bottom Indicator */}
                <div className="mt-4 h-1 w-10 rounded-full bg-blue-900/100 transition-all duration-300 group-hover:w-16" />
              </div>
            );
          })}
        </div>

        {/* Bottom Note */}
        <div className="mt-7 flex items-center justify-center gap-2 text-center text-xs font-medium text-slate-500">
          <ShieldIcon />
          <span>Your information is handled through a secure digital platform.</span>
        </div>

      </div>
    </section>
  );
}

function ShieldIcon() {
  return (
    <CheckCircle size={16} className="shrink-0 text-blue-900/100" />
  );
}

export default HowItWorks;
