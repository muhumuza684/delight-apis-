/**
 * Validates and coerces a request body against a resource's field schema.
 * Returns { valid, errors, data } where data has only known fields, with
 * defaults applied and correct types coerced for SQLite storage.
 */
function validateAgainstSchema(fields, body, { partial = false } = {}) {
  const errors = [];
  const data = {};

  for (const [field, def] of Object.entries(fields)) {
    const present = Object.prototype.hasOwnProperty.call(body, field);

    if (!present) {
      if (def.required && !partial) {
        errors.push(`${field} is required`);
      } else if (def.default !== undefined && !partial) {
        data[field] = coerce(def.default, def.type);
      }
      continue;
    }

    const value = body[field];
    if (!typeMatches(value, def.type)) {
      errors.push(`${field} must be of type ${def.type}`);
      continue;
    }

    data[field] = coerce(value, def.type);
  }

  return { valid: errors.length === 0, errors, data };
}

function typeMatches(value, type) {
  if (type === 'string') return typeof value === 'string';
  if (type === 'number') return typeof value === 'number' && !Number.isNaN(value);
  if (type === 'boolean') return typeof value === 'boolean';
  return false;
}

function coerce(value, type) {
  if (type === 'boolean') return value ? 1 : 0; // SQLite has no native boolean
  return value;
}

function decodeRow(row, fields) {
  if (!row) return row;
  const decoded = { ...row };
  for (const [field, def] of Object.entries(fields)) {
    if (def.type === 'boolean' && field in decoded) {
      decoded[field] = !!decoded[field];
    }
  }
  return decoded;
}

module.exports = { validateAgainstSchema, decodeRow };
