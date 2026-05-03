export const sanitizeText = (value = "") =>
  String(value)
    .replace(/[<>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 5000);

export const isEmail = (value = "") => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

export const normalizeUsername = (value = "") =>
  String(value).toLowerCase().replace(/[^a-z0-9_.]/g, "").slice(0, 24);

export const requireFields = (body, fields) => {
  const missing = fields.filter((field) => !body[field]);
  if (missing.length) {
    const error = new Error(`Missing required field(s): ${missing.join(", ")}`);
    error.statusCode = 400;
    throw error;
  }
};
