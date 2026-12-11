
import React from "react";
import {
  ShieldCheck,
  Clock,
  Users,
  Smartphone,
  CheckCircle,
} from "lucide-react";

const benefits = [
  {
    icon: ShieldCheck,
    title: "Secure & Confidential",
    description:
      "Your personal information and complaint details are handled with security and privacy in mind.",
  },
  {
    icon: Clock,
    title: "Quick & Convenient",
    description:
      "Access important police services online without unnecessary visits or long waiting times.",
  },
  {
    icon: Users,
    title: "Citizen-Centric Approach",
    description:
      "Designed to make police services easier to access and more convenient for every citizen.",
  },
  {
    icon: Smartphone,
    title: "Anytime, Anywhere",
    description:
      "Use the eRakshak platform from your phone, tablet, or computer whenever you need it.",
  },
];

function WhyChooseUs() {
  return (
    <section
      id="about"
      className="w-full bg-slate-50 px-5 py-14 sm:px-8 lg:px-12"
    >
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-12">

        {/* LEFT CONTENT */}
        <div className="w-full text-left">

          <span className="inline-block rounded-full bg-blue-900/12 text-blue-800 px-4 py-1.5 text-xs font-semibold  tracking-wider ">
            Why eRakshak?
          </span>

          <h2 className="mt-4 text-3xl font-bold leading-tight text-slate-900 sm:text-4xl">
            Why Choose <span className="text-blue-900/100">Us?</span>
          </h2>

          <p className="mt-4 max-w-xl text-sm leading-6 text-slate-600 sm:text-[15px]">
            eRakshak brings essential police services closer to citizens
            through a simple, secure, and accessible digital platform.
            We aim to make the process of accessing public services
            easier, faster, and more transparent.
          </p>

          {/* Benefits */}
          <div className="mt-7 grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2">
            {benefits.map((benefit) => {
              const Icon = benefit.icon;

              return (
                <div
                  key={benefit.title}
                  className="flex items-start gap-3"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-blue-900/100">
                    <Icon size={19} />
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      {benefit.title}
                    </h3>

                    <p className="mt-1 text-xs leading-5 text-slate-600">
                      {benefit.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bottom Message */}
          <div className="mt-7 flex items-center gap-2 text-xs font-medium text-blue-800">
            <CheckCircle size={17} />
            <span>Making digital police services accessible to everyone.</span>
          </div>
        </div>

        
{/* RIGHT IMAGE BOX */}
<div className="relative w-full">
  <div className="relative h-[300px] overflow-hidden rounded-2xl border border-slate-200 shadow-lg sm:h-[380px] lg:h-[440px]">

    <img
      src="/images/short-image.png"
      alt="eRakshak digital police services"
      className="h-full w-full object-cover"
    />

    {/* Image Overlay */}
    <div className="absolute inset-0 bg-gradient-to-b from-slate-950/40 via-transparent to-transparent" />

   

  </div>

  {/* Decorative Element */}
  <div className="absolute -bottom-3 -right-3 -z-10 h-24 w-24 rounded-2xl bg-emerald-200/70" />
</div>


      </div>
    </section>
  );
}

export default WhyChooseUs;
