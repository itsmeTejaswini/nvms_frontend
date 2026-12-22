import React from "react";
import FormSectionCard from "../../../common/components/layout/CandidateFormSectionCard";
import InputField from "../../../common/components/form/InputField";
import SelectField from "../../../common/components/form/SelectField";
import FileUploadField from "../../../common/components/form/FileUploadField";
import LevelGridPicker from "../components/custom-dropdowns/LevelGridPicker";
// import CompanySelect from "../../common/components/custom-dropdowns/CompanySelect";
import PmSelect from "../components/custom-dropdowns/PmSelect";
import {
  Person, LocationCity, Mail, Phone, Fingerprint,
  CalendarMonth, Groups, Description, PhotoCamera, UploadFile
} from "@mui/icons-material";
import CompanySelect from "../components/custom-dropdowns/CompanySelect";

// Basic Info Section
export const BasicInfoSection = ({ formData, errors, onChange, handleMobile, handleAadhar, UNIT_OPTIONS, DEPT_OPTIONS, TIER_OPTIONS, COMPANY_OPTIONS }) => (
  <FormSectionCard
    icon={Person}
    iconTone="indigo"
    title="Basic Information"
    subtitle="Identity details, unit assignment, and organization mapping"
    className="relative z-20" // <--- Add this class
  >
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="md:col-span-2">
        <InputField label="Full Name" icon={Person} name="name" placeholder="Enter full name (alphabets only)" required value={formData.name} onChange={onChange} error={errors.name} />
      </div>
      <SelectField label="Unit Location" icon={LocationCity} name="unit" value={formData.unit} onChange={onChange} options={UNIT_OPTIONS.map((u) => ({ value: u.code, label: u.label }))} placeholder="Choose Unit (BG, BP, VIZ, IND, DL)" required error={errors.unit} />
      <InputField label="Email Address" icon={Mail} type="email" name="email" placeholder="vendor@company.com" value={formData.email} onChange={onChange} error={errors.email} />
      <InputField label="Mobile No." icon={Phone} name="mobile" placeholder="10 digit mobile number" hint="10 digits" required value={formData.mobile} onChange={handleMobile} error={errors.mobile} />
      <InputField label="Aadhar Number" icon={Fingerprint} name="aadhar" placeholder="12 digit Aadhar number" hint="12 digits" required value={formData.aadhar} onChange={handleAadhar} error={errors.aadhar} />
      <SelectField label="Department" name="dept" value={formData.dept} onChange={onChange} options={DEPT_OPTIONS} placeholder="Select Department" />
      <SelectField label="Company Tier" name="tier" value={formData.tier} onChange={onChange} options={TIER_OPTIONS} placeholder="Select Tier" />
      {/* Changed md:grid-cols-1 to md:grid-cols-2 to allow two items per row */}
      <div className="md:grid-cols-2 gap-4">
        <LevelGridPicker
          formData={formData}
          handleInputChange={onChange}
          BusinessIcon={() => <span />}
        />
      </div>

      <div className="md:grid-cols-2 gap-4">
        <CompanySelect
          companies={COMPANY_OPTIONS}
          formData={formData}
          handleInputChange={onChange}
        />
      </div>
    </div>
  </FormSectionCard>
);

// Contract Section
export const ContractSection = ({ formData, errors, onChange, MANAGERS }) => (
  <FormSectionCard
    icon={CalendarMonth}
    iconTone="violet"
    title="Contract Details"
    subtitle="Engagement window and reporting manager"
    className="relative z-10"
  >
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <InputField label="DOJ in BEL" icon={CalendarMonth} type="date" name="dateOfJoiningBel" value={formData.dateOfJoiningBel} onChange={onChange} />
      <InputField label="Contract Expiry" icon={CalendarMonth} type="date" name="contractExpiry" value={formData.contractExpiry} onChange={onChange} error={errors.contractExpiry} />
      <div className="md:col-span-2 relative z-10">
        <PmSelect
          label="Project Manager"
          name="projectManager"
          options={MANAGERS}
          formData={formData}
          handleInputChange={onChange}
          icon={Groups}
        />
      </div>
    </div>
  </FormSectionCard>
);

// Verification Files Section
export const VerificationSection = ({ files, previews, errors, onFileChange, onPreview }) => (
  <FormSectionCard
    icon={Description}
    iconTone="sky"
    title="Verification Files"
    subtitle="Upload required identity & clearance records"
  >
    <div className="space-y-4">
      <FileUploadField label="Vendor Photo" icon={PhotoCamera} fileKey="photo" accept="image/*" description="Passport-style portrait photo" file={files.photo} preview={previews.photo} handleFileChange={onFileChange} error={errors.photo} onPreview={onPreview} />
      <FileUploadField label="Aadhar Card" icon={UploadFile} fileKey="aadharDoc" accept=".pdf,image/*" description="PDF or clear image copy" file={files.aadharDoc} preview={previews.aadharDoc} handleFileChange={onFileChange} onPreview={onPreview} />
      <FileUploadField label="Police Verification" icon={UploadFile} fileKey="policeDoc" accept=".pdf,image/*" description="Police clearance certificate" file={files.policeDoc} preview={previews.policeDoc} handleFileChange={onFileChange} onPreview={onPreview} />
    </div>
  </FormSectionCard>
);
