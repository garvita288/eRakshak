
import React from "react";
import {
  ShieldCheck,
  Zap,
  ScanText,
  Headset,
} from "lucide-react";

const features = [
  {
    icon: ShieldCheck,
    title: "Secure & Trusted",
    description: "Security-focused digital services",
  },
  {
    icon: Zap,
    title: "Fast & Efficient",
    description: "Simple access to online services",
  },
  {
    icon: ScanText,
    title: "OCR Technology",
    description: "Faster document data extraction",
  },
  {
    icon: Headset,
    title: "24/7 Access",
    description: "Access the portal anytime",
  },
];

function FeatureStrip() {
  return (
    <section className="relative z-10 mt-8 px-4 sm:px-6 lg:px-8">

      {/* FEATURE STRIP CONTAINER */}

      <div className="mx-auto max-w-5xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg">

        <div className="grid grid-cols-1 divide-y divide-slate-100 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x lg:divide-y-0">

          {features.map(({ icon: Icon, title, description }) => (

            <div
              key={title}
              className="flex min-h-[100px] items-center gap-3 px-4 py-4 sm:px-5"
            >

              {/* FEATURE ICON */}

              <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-700 transition duration-300 hover:bg-emerald-100">

                <Icon size={23} strokeWidth={1.9} />

              </div>


              {/* FEATURE CONTENT */}

              <div>

                <h3 className="text-sm font-bold text-slate-900">
                  {title}
                </h3>

                <p className="mt-1 text-xs leading-5 text-slate-500">
                  {description}
                </p>

              </div>

            </div>

          ))}

        </div>

      </div>

    </section>
  );
}

export default FeatureStrip;
