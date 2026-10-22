const fs = require('fs');
const path = require('path');

const VALID_TYPES = new Set(['string', 'number', 'boolean']);
const IDENTIFIER_RE = /^[a-zA-Z_][a-zA-Z0-9_]*$/;

function loadSchema(schemaPath) {
  const raw = fs.readFileSync(schemaPath || path.join(__dirname, '..', 'schema.json'), 'utf-8');
  const schema = JSON.parse(raw);

  for (const [resource, def] of Object.entries(schema)) {
    if (!IDENTIFIER_RE.test(resource)) {
      throw new Error(`Invalid resource name "${resource}" — must be a valid identifier (letters, numbers, underscores, not starting with a number)`);
    }
    if (!def.fields || typeof def.fields !== 'object') {
      throw new Error(`Resource "${resource}" must define a "fields" object`);
    }
    for (const [field, fieldDef] of Object.entries(def.fields)) {
      if (!IDENTIFIER_RE.test(field)) {
        throw new Error(`Invalid field name "${field}" in resource "${resource}"`);
      }
      if (!VALID_TYPES.has(fieldDef.type)) {
        throw new Error(`Field "${field}" in "${resource}" has invalid type "${fieldDef.type}" (must be string, number, or boolean)`);
      }
    }
  }

  return schema;
}

function sqlTypeFor(fieldType) {
  switch (fieldType) {
    case 'number': return 'REAL';
    case 'boolean': return 'INTEGER';
    default: return 'TEXT';
  }
}

module.exports = { loadSchema, sqlTypeFor };
