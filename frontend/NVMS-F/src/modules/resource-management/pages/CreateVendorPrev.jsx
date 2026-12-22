import React, { useMemo, useState } from "react";
import {
  UploadFile,
  Person,
  Mail,
  Description,
  CalendarMonth,
  Groups,
  Business,
  PhotoCamera,
  Phone,
  Fingerprint,
  LocationCity,
  Badge,
  AutoAwesome,
} from "@mui/icons-material";

import FormSectionCard from "../components/layout/FormSectionCard";
import InputField from "../components/form/InputField";
import SelectField from "../components/form/SelectField";
import FileUploadField from "../components/form/FileUploadField";
import { UNIT_OPTIONS, generateVendorId } from "../utils/vendorIdGenerator";

// Custom Dropdowns
import LevelGridPicker from "../../common/components/custom-dropdowns/LevelGridPicker";
import CompanySelect from "../../common/components/custom-dropdowns/CompanySelect";
import PmSelect from "../../common/components/custom-dropdowns/PmSelect";

//Reset VendorID Button code
import { resetVendorSequence } from "../../../common/utils/vendorIdGenerator";

// Modals
import FilePreviewModal from "../modals/FilePreviewModal";
import SuccessModal from "../modals/SuccessModal";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ||"http://172.195.120.210:8080/api/v1";

const COMPANIES = [
  "SISL", "DevIT", "ABM", "CSM", "eZest", "AKAL", "NIPPON", "DATA ING",
  "KREATE", "ADG", "QUANTUM", "PIONEER", "INVADER", "RV SOLUTIONS",
  "PERFECT ECONOMICS", "OASYS", "AMITY", "PS QUICK IT", "NET CREATIVE",
  "ORNATE", "AKIKO SHERMAN INFOTECH P LTD", "MYIMATE", "NETPROPHET",
  "SILICON", "NUTCRACKER", "AEOLOGIC",
];

const MANAGERS = [
  "Buddala Yasvanth Narayan", "Pramod Kumar Bhatt", "Praveen Kumar H T",
  "VenkataLaxmi G", "Ranganatha J", "Anitha K M", "Shashikala K L",
  "Santoshi Ravichandran", "Ravish Kumar", "Murugan S",
  "Shyamala S Kharvi", "Madhavi B", "BhagyaLakshmi A N",
];

const DEPT_OPTIONS = [
  { value: "Marketing", label: "Marketing" },
  { value: "AI/ML", label: "AI/ML" },
];

const TIER_OPTIONS = [
  { value: "tierIIWOI", label: "Tier II without increment" },
];

const CreateVendorPage = () => {
  const [formData, setFormData] = useState({
    name: "",
    unit: "",
    email: "",
    joiningDate: "",
    expiryDate: "",
    projectManager: "",
    dept: "",
    tier: "",
    level: "",
    sourceCompany: "",
    increment: "",
    salary: "",
    mobile: "",
    aadhar: "",
  });

  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Note: field keys match @ModelAttribute CreateVendorRequest on the backend:
  // photo, aadharDoc, policeDoc
  const [files, setFiles] = useState({ photo: null, aadharDoc: null, policeDoc: null });
  const [previews, setPreviews] = useState({ photo: null, aadharDoc: null, policeDoc: null });
  const [previewModal, setPreviewModal] = useState({ isOpen: false, fileKey: null });
  const [successModal, setSuccessModal] = useState({ isOpen: false, vendorId: "", data: null });
  const [isMaximized, setIsMaximized] = useState(false);

  const previewVendorId = useMemo(
    () => generateVendorId(formData.unit, { previewOnly: true }),
    [formData.unit]
  );

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) {
      newErrors.name = "Full name is required";
    } else if (!/^[a-zA-Z\s]+$/.test(formData.name)) {
      newErrors.name = "Only alphabets and spaces are allowed";
    }

    if (!formData.unit) {
      newErrors.unit = "Unit location is required to generate Vendor ID";
    }

    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Invalid email format";
    }

    if (!/^\d{10}$/.test(formData.mobile)) {
      newErrors.mobile = "Mobile number must be 10 digits";
    }

    if (!/^\d{12}$/.test(formData.aadhar)) {
      newErrors.aadhar = "Aadhar number must be 12 digits";
    }

    if (formData.joiningDate && formData.expiryDate) {
      if (new Date(formData.expiryDate) < new Date(formData.joiningDate)) {
        newErrors.expiryDate = "Expiry date cannot be before joining date";
      }
    }

    if (!files.photo) {
      newErrors.photo = "Vendor photo is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
    if (submitError) {
      setSubmitError("");
    }
  };

  const handleMobileChange = (e) => {
    const { name, value } = e.target;
    if (!/^\d*$/.test(value) || value.length > 10) return;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleAadharChange = (e) => {
    const { name, value } = e.target;
    if (!/^\d*$/.test(value) || value.length > 12) return;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleFileChange = (e, fileKey) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setFiles((prev) => ({ ...prev, [fileKey]: selectedFile }));
    if (errors[fileKey]) {
      setErrors((prev) => ({ ...prev, [fileKey]: "" }));
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviews((prev) => ({ ...prev, [fileKey]: reader.result }));
    };
    reader.readAsDataURL(selectedFile);
  };

  const buildVendorFormData = () => {
    const payload = new FormData();

    const textFields = [
      "name",
      "unit",
      "email",
      "mobile",
      "aadhar",
      "dept",
      "tier",
      "level",
      "sourceCompany",
      "increment",
      "salary",
      "joiningDate",
      "expiryDate",
      "projectManager",
    ];

    textFields.forEach((key) => {
      const val = formData[key];
      if (val !== undefined && val !== null && String(val).trim() !== "") {
        payload.append(key, String(val).trim());
      }
    });

    if (files.photo) payload.append("photo", files.photo);
    if (files.aadharDoc) payload.append("aadharDoc", files.aadharDoc);
    if (files.policeDoc) payload.append("policeDoc", files.policeDoc);

    return payload;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError("");

    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const body = buildVendorFormData();

      // Do NOT set Content-Type manually; browser sets multipart/form-data + boundary
      const response = await fetch(`${API_BASE_URL}/api/v1/vendors`, {
        method: "POST",
        body,
      });

      const responseJson = await response.json().catch(() => ({}));

      if (!response.ok) {
        const message =
          responseJson?.message ||
          `Failed to create vendor (HTTP ${response.status})`;
        throw new Error(message);
      }

      // Mirrors response.data.vendorId structure for 201 Created payloads
      const createdPayload = responseJson?.data ?? responseJson;
      const serverVendorId =
        createdPayload?.vendorId || generateVendorId(formData.unit, { previewOnly: false });

      setSuccessModal({
        isOpen: true,
        vendorId: serverVendorId,
        data: createdPayload,
      });
    } catch (err) {
      setSubmitError(err?.message || "Something went wrong while creating the vendor.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-violet-50/30 p-4 md:p-8 transition-colors duration-300">
      <div className="max-w-7xl mx-auto">
        {/* Top Header Banner */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-7 bg-white/80 backdrop-blur-xl rounded-3xl p-5 md:px-7 border border-slate-200/75 shadow-[0_4px_24px_rgb(15,23,42,0.03)]">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full mb-2">
              <AutoAwesome fontSize="inherit" />
              Vendor Onboarding
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Create Vendor Profile
            </h1>
            <p className="text-xs md:text-sm text-slate-500 mt-0.5">
              Select a candidate unit to auto-assign a unique incremental ID.
            </p>
          </div>

          {/* Live Preview ID Badge */}
          <div className="flex items-center gap-3 bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-sm self-start md:self-auto">
            <Badge className="text-indigo-400" fontSize="small" />
            <div>
              <p className="text-[10px] uppercase tracking-widest text-slate-400 font-semibold">
                Estimated Vendor ID
              </p>
              <p className="text-sm font-mono font-bold tracking-wider text-indigo-200">
                {previewVendorId || "Select Unit (e.g. NIC00001BG)"}
              </p>
            </div>
          </div>
        </div>

        {submitError && (
          <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm font-medium text-rose-700">
            {submitError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6">
            <FormSectionCard
              icon={Person}
              iconTone="indigo"
              title="Basic Information"
              subtitle="Identity details, unit assignment, and organization mapping"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <InputField
                    label="Full Name"
                    icon={Person}
                    name="name"
                    placeholder="Enter full name (alphabets only)"
                    required
                    value={formData.name}
                    onChange={handleInputChange}
                    error={errors.name}
                  />
                </div>

                <SelectField
                  label="Unit Location"
                  icon={LocationCity}
                  name="unit"
                  value={formData.unit}
                  onChange={handleInputChange}
                  options={UNIT_OPTIONS.map((u) => ({ value: u.code, label: u.label }))}
                  placeholder="Choose Unit (BG, BP, VIZ, IND, DL)"
                  required
                  error={errors.unit}
                />

                <InputField
                  label="Email Address"
                  icon={Mail}
                  type="email"
                  name="email"
                  placeholder="vendor@company.com"
                  value={formData.email}
                  onChange={handleInputChange}
                  error={errors.email}
                />

                <InputField
                  label="Mobile No."
                  icon={Phone}
                  name="mobile"
                  placeholder="10 digit mobile number"
                  hint="10 digits"
                  required
                  value={formData.mobile}
                  onChange={handleMobileChange}
                  error={errors.mobile}
                />

                <InputField
                  label="Aadhar Number"
                  icon={Fingerprint}
                  name="aadhar"
                  placeholder="12 digit Aadhar number"
                  hint="12 digits"
                  required
                  value={formData.aadhar}
                  onChange={handleAadharChange}
                  error={errors.aadhar}
                />

                <SelectField
                  label="Department"
                  name="dept"
                  value={formData.dept}
                  onChange={handleInputChange}
                  options={DEPT_OPTIONS}
                  placeholder="Select Department"
                />

                <SelectField
                  label="Company Tier"
                  name="tier"
                  value={formData.tier}
                  onChange={handleInputChange}
                  options={TIER_OPTIONS}
                  placeholder="Select Tier"
                />

                <div className="md:col-span-2 relative z-30">
                  <LevelGridPicker
                    formData={formData}
                    handleInputChange={handleInputChange}
                    BusinessIcon={Business}
                  />
                </div>

                <div className="md:col-span-2 relative z-20">
                  <CompanySelect
                    companies={COMPANIES}
                    formData={formData}
                    handleInputChange={handleInputChange}
                  />
                </div>
              </div>
            </FormSectionCard>

            <FormSectionCard
              icon={CalendarMonth}
              iconTone="violet"
              title="Contract Details"
              subtitle="Engagement window and reporting manager"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InputField
                  label="DOJ in BEL"
                  icon={CalendarMonth}
                  type="date"
                  name="joiningDate"
                  value={formData.joiningDate}
                  onChange={handleInputChange}
                />

                <InputField
                  label="Contract Expiry"
                  icon={CalendarMonth}
                  type="date"
                  name="expiryDate"
                  value={formData.expiryDate}
                  onChange={handleInputChange}
                  error={errors.expiryDate}
                />

                <div className="md:col-span-2 relative z-10">
                  <PmSelect
                    label="Project Manager"
                    name="projectManager"
                    options={MANAGERS}
                    formData={formData}
                    handleInputChange={handleInputChange}
                    icon={Groups}
                  />
                </div>
              </div>
            </FormSectionCard>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            <FormSectionCard
              icon={Description}
              iconTone="sky"
              title="Verification Files"
              subtitle="Upload required identity & clearance records"
            >
              <div className="space-y-4">
                <FileUploadField
                  label="Vendor Photo"
                  icon={PhotoCamera}
                  fileKey="photo"
                  accept="image/*"
                  description="Passport-style portrait photo"
                  file={files.photo}
                  preview={previews.photo}
                  handleFileChange={handleFileChange}
                  error={errors.photo}
                  onPreview={(key) => setPreviewModal({ isOpen: true, fileKey: key })}
                />

                <FileUploadField
                  label="Aadhar Card"
                  icon={UploadFile}
                  fileKey="aadharDoc"
                  accept=".pdf,image/*"
                  description="PDF or clear image copy"
                  file={files.aadharDoc}
                  preview={previews.aadharDoc}
                  handleFileChange={handleFileChange}
                  onPreview={(key) => setPreviewModal({ isOpen: true, fileKey: key })}
                />

                <FileUploadField
                  label="Police Verification"
                  icon={UploadFile}
                  fileKey="policeDoc"
                  accept=".pdf,image/*"
                  description="Police clearance certificate"
                  file={files.policeDoc}
                  preview={previews.policeDoc}
                  handleFileChange={handleFileChange}
                  onPreview={(key) => setPreviewModal({ isOpen: true, fileKey: key })}
                />
              </div>
            </FormSectionCard>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 px-6 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 hover:from-indigo-600 hover:to-violet-600 disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-2xl transition-all duration-300 shadow-[0_10px_25px_rgb(15,23,42,0.16)] hover:shadow-[0_12px_28px_rgb(79,70,229,0.28)] active:scale-[0.98] cursor-pointer"
            >
              {isSubmitting ? "Creating Vendor Account..." : "Create Vendor Account"}
            </button>

          </div>
        </form>
      </div>

      <FilePreviewModal
        isOpen={previewModal.isOpen}
        fileKey={previewModal.fileKey}
        previews={previews}
        isMaximized={isMaximized}
        setIsMaximized={setIsMaximized}
        onClose={() => setPreviewModal({ isOpen: false, fileKey: null })}
      />

      <SuccessModal
        isOpen={successModal.isOpen}
        vendorId={successModal.vendorId}
        data={successModal.data}
        onClose={() => setSuccessModal({ isOpen: false, vendorId: "", data: null })}
      />
    </div>
  );
};

export default CreateVendorPage;