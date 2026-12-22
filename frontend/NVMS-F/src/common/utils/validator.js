export const validators = {
  isNullOrBlank(str) {
    return !str || str.trim().length === 0;
  },

  isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  },
};
