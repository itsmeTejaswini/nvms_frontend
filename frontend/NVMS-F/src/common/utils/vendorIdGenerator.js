export const UNIT_OPTIONS = [
    { code: "BG", label: "Bengaluru (BG)", city: "Bengaluru" },
    { code: "BP", label: "Bhopal (BP)", city: "Bhopal" },
    { code: "VIZ", label: "Vizag (VIZ)", city: "Vizag" },
    { code: "IND", label: "Indore (IND)", city: "Indore" },
    { code: "DL", label: "Delhi (DL)", city: "Delhi" },
];

const STORAGE_KEY = "nic_vendor_sequence_v1";
let memorySequence = 0;

const readSequence = () => {
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        const parsed = raw ? parseInt(raw, 10) : 0;
        return Number.isNaN(parsed) ? memorySequence : parsed;
    } catch {
        return memorySequence;
    }
};

const writeSequence = (nextVal) => {
    memorySequence = nextVal;
    try {
        window.localStorage.setItem(STORAGE_KEY, String(nextVal));
    } catch {
        // Ignore storage quota or restricted mode errors
    }
};

/**
 * Generates a unique Vendor ID like NIC00001BG
 * @param {string} unitCode - BG | BP | VIZ | IND | DL
 * @param {object} options - { previewOnly?: boolean }
 */
export const generateVendorId = (unitCode, { previewOnly = false } = {}) => {
    const normalizedUnit = (unitCode || "").trim().toUpperCase();
    const validCodes = new Set(UNIT_OPTIONS.map((u) => u.code));
    if (!validCodes.has(normalizedUnit)) return "";

    const current = readSequence();
    const targetSeq = previewOnly ? current + 1 : current + 1;

    if (!previewOnly) {
        writeSequence(targetSeq);
    }

    const paddedNumber = String(targetSeq).padStart(5, "0");
    return `NIC${paddedNumber}${normalizedUnit}`;
};

