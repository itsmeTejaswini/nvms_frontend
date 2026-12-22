export const dateFormatter = {
  format(dateString) {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toISOString().replace("T", " ").substring(0, 19);
  },

  toDisplayString(dateString) {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString();
  },
};
