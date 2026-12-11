
import React from "react";
import {
  PhoneCall,
  ShieldAlert,
  Mail,
  MessageCircle,
  AlertTriangle,
  ExternalLink,
  HeartHandshake,
  Siren,
  Building2,
  Clock,
  FileText,
  Search,
  MapPin,
} from "lucide-react";

function HelpSupport() {
  const emergencyContacts = [
    {
      title: "Police Emergency",
      number: "112",
      description: "Immediate police and emergency assistance.",
      color: "bg-red-50 text-red-700",
    },
    {
      title: "Cyber Financial Fraud",
      number: "1930",
      description: "Report online financial and banking fraud.",
      color: "bg-amber-50 text-amber-700",
    },
    {
      title: "Women Helpline",
      number: "1090",
      description: "Women safety assistance in Madhya Pradesh.",
      color: "bg-pink-50 text-pink-700",
    },
    {
      title: "Child Helpline",
      number: "1098",
      description: "Assistance and protection for children.",
      color: "bg-purple-50 text-purple-700",
    },
    {
      title: "Ambulance",
      number: "108",
      description: "Medical emergency and ambulance services.",
      color: "bg-green-50 text-green-700",
    },
    {
      title: "Fire Emergency",
      number: "101",
      description: "Fire and rescue assistance.",
      color: "bg-orange-50 text-orange-700",
    },
    {
      title: "CM Helpline",
      number: "181",
      description: "Madhya Pradesh government grievance assistance.",
      color: "bg-blue-50 text-blue-700",
    },
  ];

  const supportGuides = [
    {
      icon: FileText,
      title: "How to File an FIR",
      description:
        "Complete the complaint form, provide incident details, upload evidence and complete identity verification.",
    },
    {
      icon: Search,
      title: "Track Your Complaint",
      description:
        "Visit My Complaints or Track Complaint to check the latest status of your submitted complaint.",
    },
    {
      icon: ShieldAlert,
      title: "Identity Verification",
      description:
        "Complete the identity verification process before submitting your complaint.",
    },
    {
      icon: HeartHandshake,
      title: "Need Assistance?",
      description:
        "For immediate danger, contact emergency services. For website-related issues, contact your project support team.",
    },
  ];

  return (
    <section className="space-y-7">
      {/* HEADER */}
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">
          CITIZEN PORTAL / ASSISTANCE
        </p>

        <h1 className="mt-2 text-2xl font-bold text-[#041936] sm:text-3xl">
          Help & Support
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Emergency contacts, police administration information and
          assistance for using the eRakshak citizen portal.
        </p>
      </div>

      {/* EMERGENCY BANNER */}
      <div className="flex items-start gap-4 rounded-2xl border border-red-200 bg-red-50 p-5">
        <div className="rounded-xl bg-red-100 p-3 text-red-600">
          <Siren size={25} />
        </div>

        <div className="flex-1">
          <h2 className="font-bold text-red-900">
            Facing an Emergency?
          </h2>

          <p className="mt-1 text-sm leading-6 text-red-800">
            If you or someone else is in immediate danger, call 112
            directly. Do not wait for a response through this website.
          </p>

          <a
            href="tel:112"
            className="mt-3 inline-flex items-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
          >
            <PhoneCall size={16} />
            Call Emergency Helpline 112
          </a>
        </div>
      </div>

      {/* EMERGENCY CONTACTS */}
      <div>
        <div className="mb-4">
          <h2 className="text-lg font-bold text-[#041936]">
            Emergency Helpline Numbers
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Important helpline numbers for citizens of Madhya Pradesh.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {emergencyContacts.map((contact) => (
            <div
              key={contact.number + contact.title}
              className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div
                className={`mb-4 inline-flex rounded-xl p-3 ${contact.color}`}
              >
                <PhoneCall size={22} />
              </div>

              <h3 className="font-semibold text-[#041936]">
                {contact.title}
              </h3>

              <p className="mt-1 min-h-10 text-sm leading-5 text-slate-500">
                {contact.description}
              </p>

              <a
                href={`tel:${contact.number}`}
                className="mt-3 inline-flex items-center gap-2 text-xl font-bold text-blue-800 hover:text-blue-600"
              >
                {contact.number}
                <PhoneCall size={16} />
              </a>
            </div>
          ))}
        </div>
      </div>

      {/* MP POLICE ADMINISTRATION */}
      <div>
        <div className="mb-4">
          <h2 className="text-lg font-bold text-[#041936]">
            Police Administration & Contact Centre
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Official Madhya Pradesh Police emergency response contact
            information.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
              <Building2 size={24} />
            </div>

            <div>
              <h3 className="font-bold text-[#041936]">
                MP Police Dial 112
              </h3>
              <p className="text-xs text-slate-500">
                Madhya Pradesh Police Emergency Services
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div>
              <p className="text-xs font-semibold uppercase text-slate-400">
                Contact Number
              </p>
              <a
                href="tel:07552555250"
                className="mt-1 block font-semibold text-blue-800"
              >
                0755-2555250
              </a>
              <p className="mt-1 text-xs text-slate-500">
                Helpline for callers outside Madhya Pradesh.
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase text-slate-400">
                WhatsApp
              </p>
              <a
                href="https://wa.me/917869700112"
                target="_blank"
                rel="noreferrer"
                className="mt-1 block font-semibold text-blue-800"
              >
                +91 7869700112
              </a>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase text-slate-400">
                Official Email
              </p>
              <a
                href="mailto:info.dial112@mppolice.gov.in"
                className="mt-1 break-all font-semibold text-blue-800"
              >
                info.dial112@mppolice.gov.in
              </a>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase text-slate-400">
                Availability
              </p>
              <p className="mt-1 flex items-center gap-2 font-semibold text-emerald-700">
                <Clock size={16} />
                24 × 7 Emergency Service
              </p>
            </div>
          </div>

          <div className="mt-5 border-t border-slate-100 pt-5">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase text-slate-400">
              <MapPin size={15} />
              Office Address
            </p>

            <p className="mt-2 text-sm text-slate-700">
              Police Telecommunication Headquarters, Bhadbhada Road,
              Bhopal, Madhya Pradesh, India.
            </p>
          </div>

          <a
            href="https://dial112.mppolice.gov.in/contact.php"
            target="_blank"
            rel="noreferrer"
            className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-900"
          >
            Official MP Police Contact Page
            <ExternalLink size={15} />
          </a>
        </div>
      </div>

      {/* INDORE POLICE */}
      <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
            <Building2 size={23} />
          </div>

          <div>
            <h3 className="font-bold text-[#041936]">
              Indore Police Commissionerate
            </h3>
            <p className="text-sm text-slate-500">
              Official Indore Police information and citizen services.
            </p>
          </div>
        </div>

        <a
          href="https://indore.mppolice.gov.in/"
          target="_blank"
          rel="noreferrer"
          className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-900"
        >
          Visit Indore Police Website
          <ExternalLink size={15} />
        </a>
      </div>

      {/* CITIZEN GUIDES */}
      <div>
        <h2 className="mb-4 text-lg font-bold text-[#041936]">
          eRakshak Citizen Assistance
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          {supportGuides.map((guide) => {
            const Icon = guide.icon;

            return (
              <div
                key={guide.title}
                className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
              >
                <div className="mb-3 inline-flex rounded-xl bg-blue-50 p-3 text-blue-700">
                  <Icon size={22} />
                </div>

                <h3 className="font-semibold text-[#041936]">
                  {guide.title}
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-500">
                  {guide.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* PROJECT SUPPORT NOTICE */}
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
        <div className="flex items-center gap-2">
          <AlertTriangle size={20} className="text-amber-700" />
          <h3 className="font-semibold text-amber-900">
            Important Project Notice
          </h3>
        </div>

        <p className="mt-2 text-sm leading-6 text-amber-800">
          eRakshak is an academic demonstration project and is not
          currently an official government police portal. Complaints
          submitted through this project are stored within its own
          application system and are not automatically registered with
          Madhya Pradesh Police. For real emergencies or official
          complaints, contact the appropriate government authority.
        </p>
      </div>
    </section>
  );
}

export default HelpSupport;
