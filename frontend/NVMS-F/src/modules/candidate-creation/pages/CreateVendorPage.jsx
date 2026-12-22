import React, { useState } from "react";
// This is much safer for Vite/Axios environments

// Instead of one big line, do this:
import AutoAwesome from "@mui/icons-material/AutoAwesome";

// Architecture Imports
import { createVendor } from "../api/VendorApi";
import { UNIT_OPTIONS } from "../../../common/utils/vendorIdGenerator";
import { BasicInfoSection, ContractSection, VerificationSection } from "../components/VendorFormComponents";
import FilePreviewModal from "../modals/FilePreviewModal";
import SuccessModal from "../modals/SuccessModal";
import ErrorModal from "../modals/ErrorModal";

// --- MOCK DATA ---
const existingVendors = [
    { name: "John Doe", mobile: "9876543210", aadhar: "123456789012" },
    { name: "Jane Smith", mobile: "1111111111", aadhar: "999999999999" }
];

const COMPANIES = ["SISL", "DevIT", "ABM", "CSM", "eZest", "AKAL", "NIPPON", "DATA ING", "KREATE", "ADG", "QUANTUM", "PIONEER", "INVADER", "RV SOLUTIONS", "PERFECT ECONOMICS", "OASYS", "AMITY", "PS QUICK IT", "NET CREATIVE", "ORNATE", "AKIKO SHERMAN INFOTECH P LTD", "MYIMATE", "NETPROPHET", "SILICON", "NUTCRACKER", "AEOLOGIC"];
const MANAGERS = ["Buddala Yasvanth Narayan", "Pramod Kumar Bhatt", "Praveen Kumar H T", "VenkataLaxmi G", "Ranganatha J", "Anitha K M", "Shashikala K L", "Santoshi Ravichandran", "Ravish Kumar", "Murugan S", "Shyamala S Kharvi", "Madhavi B", "BhagyaLakshmi A N"];
const DEPT_OPTIONS = [{ value: "Marketing", label: "Marketing" }, { value: "AI/ML", label: "AI/ML" }];
const TIER_OPTIONS = [
    { value: "TIER_2_NO_INCREMENT", label: "Tier II without increment" },
    { value: "TIER_2_ONE_INCREMENT", label: "Tier II with 1 Increment" },
    { value: "TIER_2_UAX", label: "Tier II with UAX" },
    { value: "TIER_3_NO_INCREMENT", label: "Tier III without Increment" },
    { value: "TIER_3_ONE_INCREMENT", label: "Tier III with 1 Increment" },
    { value: "TIER_3_TWO_INCREMENT", label: "Tier III with 2 Increment" },
    { value: "TIER_3_THREE_INCREMENT", label: "Tier III with 3 Increment" },
    { value: "TIER_3_FOUR_INCREMENT", label: "Tier III with 4 Increment" }
];

//For Testing while debugging
const MOCK_TEST_DATA = {
    name: "Test Vendor User",
    unit: "BEL UNIT 1", // Ensure this matches a value in UNIT_OPTIONS
    email: "test.vendor@example.com",
    mobile: "9876543210",
    aadhar: "123456789012",
    dept: "AI/ML", // Ensure this matches a value in DEPT_OPTIONS
    tier: "TIER_2_ONE_INCREMENT", // Ensure this matches a value in TIER_OPTIONS
    level: 1,
    sourceCompany: "DevIT",
    dateOfJoiningBel: "2023-10-01",
    contractExpiry: "2025-10-01",
    projectManagerInCharge: "Pramod Kumar Bhatt"
};
/**
 * UI STATE: These keys match exactly what your 
 * BasicInfoSection components are looking for.
 */
const INITIAL_FORM_STATE = {
    name: "",            // UI name
    unit: "",            // UI unit
    email: "",           // UI email
    mobile: "",          // UI mobile
    aadhar: "",          // UI aadhar
    dept: "",            // UI dept
    tier: "",            // UI tier
    level: 0,
    sourceCompany: "",
    dateOfJoiningBel: "",
    contractExpiry: "",
    projectManagerInCharge: ""
};

const INITIAL_FILES_STATE = { photo: null, aadharDoc: null, policeDoc: null };
const INITIAL_PREVIEWS_STATE = { photo: null, aadharDoc: null, policeDoc: null };

const CreateVendorPage = () => {
    const [formData, setFormData] = useState(INITIAL_FORM_STATE);
    const [errors, setErrors] = useState({});
    const [submitError, setSubmitError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [files, setFiles] = useState(INITIAL_FILES_STATE);
    const [previews, setPreviews] = useState(INITIAL_PREVIEWS_STATE);
    const [previewModal, setPreviewModal] = useState({ isOpen: false, fileKey: null });
    const [successModal, setSuccessModal] = useState({ isOpen: false, vendorId: "", data: null });
    // 2. State for the Modal VISIBILITY (This is what's missing!)
    const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
    const [isMaximized, setIsMaximized] = useState(false);
    const [errorModal, setErrorModal] = useState({ isOpen: false, message: "" });
    // --- INPUT HELPERS ---
    const handleMobile = (e) => {
        const { name, value } = e.target;
        const onlyNums = value.replace(/[^0-9]/g, '');
        if (onlyNums.length <= 10) {
            setFormData((prev) => ({ ...prev, [name]: onlyNums }));
        }
    };

    // 2. Helper functions (Place these outside your component)
    const generateRandomAadhar = () => Math.floor(100000000000 + Math.random() * 900000000000).toString();
    const generateRandomPhone = () => Math.floor(7000000000 + Math.random() * 2999999999).toString();

    // ... inside your component ...

    const fillTestData = () => {
        // 3. Create the dynamic object by spreading the mock data
        // and OVERWRITING the mobile and aadhar fields with the correct keys.
        const dynamicTestData = {
            ...MOCK_TEST_DATA,
            mobile: generateRandomPhone(), // Use 'mobile' because that's what MOCK_TEST_DATA uses
            aadhar: generateRandomAadhar(), // Use 'aadhar' because that's what MOCK_TEST_DATA uses
        };

        setFormData(dynamicTestData);
        setErrors({});
        setSubmitError("");
        console.log("Injected Unique Data:", dynamicTestData);
    };

    const handleAadhar = (e) => {
        const { name, value } = e.target;
        const onlyNums = value.replace(/[^0-9]/g, '');
        if (onlyNums.length <= 12) {
            setFormData((prev) => ({ ...prev, [name]: onlyNums }));
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
    };

    const handleFileChange = (e, fileKey) => {
        const selectedFile = e.target.files?.[0];
        if (!selectedFile) return;
        setFiles((prev) => ({ ...prev, [fileKey]: selectedFile }));
        const reader = new FileReader();
        reader.onloadend = () => setPreviews((prev) => ({ ...prev, [fileKey]: reader.result }));
        reader.readAsDataURL(selectedFile);
    };

    const resetForm = () => {
        setFormData(INITIAL_FORM_STATE);
        setFiles(INITIAL_FILES_STATE);
        setPreviews(INITIAL_PREVIEWS_STATE);
        setErrors({});
        setSubmitError("");
    };

    // --- VALIDATION LOGIC (Uses UI Keys) ---
    const validate = () => {
        const newErrors = {};

        const isDuplicate = existingVendors.some(v =>
            (formData.mobile && v.mobile === formData.mobile) ||
            (formData.aadhar && v.aadhar === formData.aadhar)
        );

        if (isDuplicate) {
            setSubmitError("Candidate already exists with this Mobile or Aadhar number.");
            return false;
        }

        if (!formData.name.trim()) newErrors.name = "Full name is required";
        if (!formData.unit) newErrors.unit = "Unit location is required";
        if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = "Invalid email";
        if (!/^\d{10}$/.test(formData.mobile)) newErrors.mobile = "Mobile must be 10 digits";
        if (!/^\d{12}$/.test(formData.aadhar)) newErrors.aadhar = "Aadhar must be 12 digits";
        if (formData.dateOfJoiningBel && formData.contractExpiry && new Date(formData.contractExpiry) < new Date(formData.dateOfJoiningBel)) {
            newErrors.contractExpiry = "Expiry cannot be before joining date";
        }
        if (!files.photo) newErrors.photo = "Vendor photo is required";

        setErrors(newErrors);
        console.log("Validation Errors:", newErrors); // <--- ADD THIS
        return Object.keys(newErrors).length === 0;
    };

    // --- SUBMIT LOGIC (Maps UI keys -> Backend keys) ---
    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitError("");
        if (!validate()) return;
        setIsSubmitting(true);

        try {
            const dataToSend = new FormData();

            const mappedData = {
                fullName: formData.name,
                unitCode: formData.unit,
                emailAddress: formData.email,
                phoneNumber: formData.mobile,
                aadhaarNumber: formData.aadhar,
                department: formData.dept,
                tierCategory: formData.tier,
                level: formData.level,
                sourceCompany: formData.sourceCompany,
                dateOfJoiningBel: formData.dateOfJoiningBel,
                contractExpiry: formData.contractExpiry,
                projectManagerInCharge: formData.projectManagerInCharge
            };

            const candidateBlob = new Blob([JSON.stringify(mappedData)], { type: 'application/json' });
            dataToSend.append("candidate", candidateBlob);

            if (files.photo) dataToSend.append("photo", files.photo);
            if (files.aadharDoc) dataToSend.append("aadhaarCard", files.aadharDoc);
            if (files.policeDoc) dataToSend.append("policeVerification", files.policeDoc);
            if (files.offerLetter) dataToSend.append("offerLetter", files.offerLetter);

            // 1. The 'result' is now the full Axios Response object
            const result = await createVendor(dataToSend);
            console.log("DEBUG: Full Axios Response:", result);

            // 2. Extract the data payload
            // Most Spring Boot APIs return data in result.data (if it's a direct object)
            // or result.data.data (if it's wrapped in a standard Envelope)
            const responsePayload = result.data;

            let actualVendorInfo = null;

            if (responsePayload) {
                // Check if the data is nested inside a 'data' property (Standard Spring Envelope)
                if (responsePayload.data && typeof responsePayload.data === 'object') {
                    actualVendorInfo = responsePayload.data;
                } else {
                    // The payload itself IS the vendor object
                    actualVendorInfo = responsePayload;
                }
            }

            console.log("DEBUG: Extracted Vendor Info:", actualVendorInfo);

            // 3. Validation check
            if (!actualVendorInfo || typeof actualVendorInfo !== 'object' || Object.keys(actualVendorInfo).length === 0) {
                throw new Error("The server responded successfully, but the vendor information was missing from the payload.");
            }

            // 4. Success - Update State
            setSuccessModal({
                // Look for the ID in common backend field names
                vendorId: actualVendorInfo.vendorId || actualVendorInfo.publicId || actualVendorInfo.id || "N/A",
                data: actualVendorInfo
            });

            setIsSuccessModalOpen(true);
            resetForm();

        } catch (err) {
            console.error("Submission Error Details:", err);

            // Check if error was thrown by our custom error handling in the interceptor
            const errorMessage = err.message || "An unexpected error occurred";

            setErrorModal({
                isOpen: true,
                message: errorMessage
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-violet-50/30 px-4 pb-4 pt-2 md:px-8 md:pb-8 md:pt-4 transition-colors duration-300">
            <div className="max-w-[95%] xl:max-w-[1600px] mx-auto">

                <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-6 mb-7 bg-white/80 backdrop-blur-xl rounded-3xl p-6 md:px-8 border border-slate-200/75 shadow-sm">
                    {/* Left Side: Title & Subtitle */}
                    <div className="flex-1">
                        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full mb-2">
                            <AutoAwesome fontSize="inherit" />
                            Vendor Onboarding
                        </div>
                        <h1 className="text-2xl md:text-3xl font-bold text-slate-900">
                            Create Vendor Profile
                        </h1>
                        <p className="text-xs md:text-sm text-slate-500">
                            Enter candidate details to register a new vendor.
                        </p>
                    </div>

                    {/* Right Side: Actions (Pushed to the end) */}
                    <div className="flex items-center justify-end">
                        <button
                            type="button"
                            onClick={fillTestData}
                            className="text-[10px] uppercase tracking-wider font-bold px-3 py-1.5 bg-amber-100 text-amber-700 border border-amber-300 rounded-lg hover:bg-amber-200 transition-all active:scale-95 shadow-sm"
                        >
                            ⚡ Fill Test Data
                        </button>
                    </div>
                </div>

                {submitError && (
                    <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-700 font-medium">
                        ⚠️ {submitError}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-6 gap-6 lg:gap-10">
                    <div className="lg:col-span-4 space-y-6">
                        <BasicInfoSection
                            formData={formData}
                            errors={errors}
                            onChange={handleInputChange}
                            handleMobile={handleMobile}
                            handleAadhar={handleAadhar}
                            UNIT_OPTIONS={UNIT_OPTIONS}
                            DEPT_OPTIONS={DEPT_OPTIONS}
                            TIER_OPTIONS={TIER_OPTIONS}
                            COMPANY_OPTIONS={COMPANIES}
                        />
                        <ContractSection
                            formData={formData}
                            errors={errors}
                            onChange={handleInputChange}
                            MANAGERS={MANAGERS}
                        />
                    </div>

                    <div className="lg:col-span-2 space-y-6">
                        <VerificationSection
                            files={files}
                            previews={previews}
                            errors={errors}
                            onFileChange={handleFileChange}
                            onPreview={(key) => setPreviewModal({ isOpen: true, fileKey: key })}
                        />
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full py-4 px-6 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 hover:from-indigo-600 hover:to-violet-600 disabled:opacity-60 text-white text-sm font-semibold rounded-2xl transition-all shadow-lg"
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
                isOpen={isSuccessModalOpen}
                vendorId={successModal.vendorId}
                data={successModal.data}
                // Simply turn off the visibility and clear the data
                onClose={() => {
                    setIsSuccessModalOpen(false);
                    setSuccessModal({ vendorId: "", data: null });
                }}
            />

            <ErrorModal
                isOpen={errorModal.isOpen}
                message={errorModal.message}
                onClose={() => setErrorModal({ isOpen: false, message: "" })}
            />
        </div>
    );
};

export default CreateVendorPage;