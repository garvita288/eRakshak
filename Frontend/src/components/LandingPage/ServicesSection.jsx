
import React from "react";
import {
  FileText,
  Search,
  ShieldCheck,
  MessageSquare,
  AlertTriangle,
  Clock,
  ArrowRight,
  UserCheck,
} from "lucide-react";

const services = [
  {
    icon: FileText,
    title: "Online Complaint",
    description:
      "Register complaints online without visiting a police station. Submit your details, describe the incident, and upload supporting documents.",
    points: ["Easy complaint submission", "Document upload support"],
  },
  {
    icon: Search,
    title: "Track Complaint",
    description:
      "Stay updated on your complaint status using your unique complaint reference number. Follow progress and check important updates.",
    points: ["Real-time status updates", "Transparent tracking"],
  },
  {
    icon: ShieldCheck,
    title: "Women Safety",
    description:
      "Access dedicated support resources and report safety-related concerns through a secure and convenient digital platform.",
    points: ["Safety-focused assistance", "Confidential reporting"],
  },
  {
    icon: MessageSquare,
    title: "Cyber Crime Report",
    description:
      "Report online fraud, identity theft, suspicious activities, and other cyber-related incidents with relevant evidence.",
    points: ["Report cyber incidents", "Attach digital evidence"],
  },
  {
    icon: AlertTriangle,
    title: "Emergency Assistance",
    description:
      "Find important emergency contact information and guidance to help you respond quickly during urgent situations.",
    points: ["Emergency contact details", "Quick access to help"],
  },
  {
    icon: Clock,
    title: "Police Services",
    description:
      "Explore available police services, understand application procedures, and access essential information from one place.",
    points: ["Convenient online access", "Service information"],
  },
];

function Services() {
  return (
    <section
      id="services"
      className="bg-slate-50 px-5 py-16 sm:px-8 lg:px-12"
    >
      <div className="mx-auto max-w-6xl">

        {/* Centered Heading */}
        <div className="mb-10 text-center">
          <span className="inline-block rounded-full bg-blue-900/12 text-blue-800 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider">
            What We Offer
          </span>

          <h2 className="mt-3 text-3xl font-bold text-slate-900 sm:text-4xl">
            Our <span className="text-blue-900/100">Services</span>
          </h2>

          <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
            Access essential police services through one secure and
            convenient digital platform. We're making public services
            simpler, faster, and more accessible.
          </p>
        </div>

        {/* Smaller Service Cards */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => {
            const Icon = service.icon;

            return (
              <div
                key={service.title}
                className="group rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-emerald-300 hover:shadow-lg"
              >
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-blue-900/100 transition-colors group-hover:bg-emerald-600 group-hover:text-white">
                  <Icon size={22} />
                </div>

                <h3 className="text-lg font-bold text-slate-900">
                  {service.title}
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {service.description}
                </p>

                <ul className="mt-4 space-y-2">
                  {service.points.map((point) => (
                    <li
                      key={point}
                      className="flex items-center gap-2 text-xs font-medium text-slate-600"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-blue-900/100" />
                      {point}
                    </li>
                  ))}
                </ul>

                <a
                  href="/login"
                  className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-blue-900/100 transition-all hover:gap-3"
                >
                  Explore Service
                  <ArrowRight size={16} />
                </a>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}

export default Services;
