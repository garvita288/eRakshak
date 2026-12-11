
import React from "react";
import {
  Smartphone,
  ShieldAlert,
  LockKeyhole,
  Users,
  AlertTriangle,
  FileText,
} from "lucide-react";

const categories = [
  {
    id: 1,
    key: "lost_property",
    name: "Lost Property",
    description: "Lost phone, documents, wallet or valuables",
    icon: Smartphone,
  },
  {
    id: 2,
    key: "cyber_crime",
    name: "Cyber Crime",
    description: "Online fraud, UPI fraud, hacking or identity theft",
    icon: ShieldAlert,
  },
  {
    id: 3,
    key: "theft_robbery",
    name: "Theft & Robbery",
    description: "Theft, burglary, robbery or vehicle theft",
    icon: LockKeyhole,
  },
  {
    id: 4,
    key: "harassment",
    name: "Harassment",
    description: "Stalking, threats or domestic harassment",
    icon: Users,
  },
  {
    id: 5,
    key: "violent_crimes",
    name: "Violent Crimes",
    description: "Assault, physical violence or other serious incidents",
    icon: AlertTriangle,
  },
  {
    id: 6,
    key: "other_complaints",
    name: "Other Complaints",
    description: "Property disputes and other incidents",
    icon: FileText,
  },
];

const subcategories = {
  lost_property: [
    { id: 101, key: "lost_mobile_phone", name: "Lost Mobile Phone" },
    { id: 102, key: "lost_documents", name: "Lost Documents" },
    { id: 103, key: "lost_wallet", name: "Lost Wallet" },
    { id: 104, key: "lost_vehicle", name: "Lost Vehicle" },
    { id: 105, key: "other", name: "Other" },
  ],

  cyber_crime: [
    {
      id: 201,
      key: "upi_online_payment_fraud",
      name: "UPI / Online Payment Fraud",
    },
    {
      id: 202,
      key: "social_media_harassment",
      name: "Social Media Harassment",
    },
    { id: 203, key: "hacking", name: "Hacking" },
    { id: 204, key: "identity_theft", name: "Identity Theft" },
    { id: 205, key: "other", name: "Other" },
  ],

  theft_robbery: [
    { id: 301, key: "mobile_theft", name: "Mobile Theft" },
    { id: 302, key: "vehicle_theft", name: "Vehicle Theft" },
    { id: 303, key: "house_burglary", name: "House Burglary" },
    { id: 304, key: "robbery", name: "Robbery" },
    { id: 305, key: "other", name: "Other" },
  ],

  harassment: [
    { id: 401, key: "stalking", name: "Stalking" },
    { id: 402, key: "threats", name: "Threats" },
    {
      id: 403,
      key: "domestic_harassment",
      name: "Domestic Harassment",
    },
    {
      id: 404,
      key: "workplace_harassment",
      name: "Workplace Harassment",
    },
    { id: 405, key: "other", name: "Other" },
  ],

  violent_crimes: [
    { id: 501, key: "physical_assault", name: "Physical Assault" },
    { id: 502, key: "serious_injury", name: "Serious Injury" },
    { id: 503, key: "murder", name: "Murder" },
    { id: 504, key: "other", name: "Other" },
  ],

  other_complaints: [
    { id: 601, key: "property_dispute", name: "Property Dispute" },
    { id: 602, key: "missing_person", name: "Missing Person" },
    { id: 603, key: "public_nuisance", name: "Public Nuisance" },
    { id: 604, key: "other", name: "Other" },
  ],
};

function ComplaintCategory({ value, onChange }) {
  const selectedCategory = categories.find(
    (item) => item.key === value.categoryKey
  );

  const selectedSubcategories = selectedCategory
    ? subcategories[selectedCategory.key] || []
    : [];

  const selectedSubcategory = selectedSubcategories.find(
    (item) => item.key === value.subcategoryKey
  );

  const isOtherSelected = selectedSubcategory?.key === "other";

  const updateCategory = (category) => {
    onChange({
      ...value,
      categoryId: category.id,
      categoryKey: category.key,
      category: category.name,

      subcategoryId: "",
      subcategoryKey: "",
      subcategory: "",

      otherSubcategory: "",
    });
  };

  const updateSubcategory = (subcategoryKey) => {
    const selected = selectedSubcategories.find(
      (item) => item.key === subcategoryKey
    );

    onChange({
      ...value,

      subcategoryId: selected?.id || "",
      subcategoryKey: selected?.key || "",
      subcategory: selected?.name || "",

      otherSubcategory: "",
    });
  };

  const updateOtherSubcategory = (text) => {
    onChange({
      ...value,
      otherSubcategory: text,
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-[#041936]">
          Select Complaint Category
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Choose the category that best describes your incident.
        </p>
      </div>

      {/* Complaint Category Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((item) => {
          const Icon = item.icon;
          const selected = value.categoryKey === item.key;

          return (
            <button
              type="button"
              key={item.id}
              onClick={() => updateCategory(item)}
              className={`rounded-xl border p-4 text-left transition ${
                selected
                  ? "border-emerald-500 bg-emerald-50 ring-2 ring-emerald-100"
                  : "border-slate-200 bg-white hover:border-blue-300 hover:shadow-sm"
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="rounded-lg bg-blue-50 p-3 text-blue-800">
                  <Icon size={23} />
                </div>

                {selected && (
                  <span className="text-xs font-bold text-emerald-700">
                    SELECTED
                  </span>
                )}
              </div>

              <h3 className="mt-4 font-bold text-[#041936]">
                {item.name}
              </h3>

              <p className="mt-1 text-xs leading-5 text-slate-500">
                {item.description}
              </p>
            </button>
          );
        })}
      </div>

      {/* Subcategory Dropdown */}
      {selectedCategory && (
        <div className="space-y-4">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Select Subcategory
            </label>

            <select
              value={value.subcategoryKey || ""}
              onChange={(e) => updateSubcategory(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-500"
            >
              <option value="">Choose a subcategory</option>

              {selectedSubcategories.map((item) => (
                <option key={item.id} value={item.key}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>

          {/* Other Subcategory Textbox */}
          {isOtherSelected && (
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Please Specify Your Complaint
              </label>

              <textarea
                value={value.otherSubcategory || ""}
                onChange={(e) =>
                  updateOtherSubcategory(e.target.value)
                }
                placeholder="Briefly describe your complaint..."
                rows={4}
                maxLength={500}
                className="w-full resize-y rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              />

              <p className="mt-1 text-right text-xs text-slate-400">
                {(value.otherSubcategory || "").length}/500 characters
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default ComplaintCategory;
