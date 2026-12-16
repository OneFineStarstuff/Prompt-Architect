export type ParsedVariableInputType = 'text' | 'textarea' | 'number' | 'json';

export interface PromptPlaceholderField {
  name: string;
  rawTokens: string[];
  defaultValue: string;
  inputType: ParsedVariableInputType;
  occurrences: number;
  lineNumbers: number[];
  hint: string;
  syntaxStyle: 'single' | 'double' | 'mixed';
}

export interface ParsedPromptPlaceholdersResult {
  fields: PromptPlaceholderField[];
  totalOccurrences: number;
  rawTags: string[];
}

// Matches either {{ ... }} OR single-brace {identifier}, {identifier:default}, {identifier | type}
// while avoiding JSON literals like {"key": "value"} or multiline blocks.
export const PROMPT_VARIABLE_TAG_REGEX =
  /\{\{\s*([^{}]+?)\s*\}\}|\{([a-zA-Z_][a-zA-Z0-9_.-]*(?:\s*(?::|\|)\s*[^{}\n"']{0,60})?)\}/g;

function inferInputType(name: string, explicitType?: string): ParsedVariableInputType {
  const lowerType = (explicitType || '').trim().toLowerCase();
  if (lowerType === 'number' || lowerType === 'float' || lowerType === 'int') return 'number';
  if (lowerType === 'json' || lowerType === 'object' || lowerType === 'array') return 'json';
  if (lowerType === 'textarea' || lowerType === 'multiline' || lowerType === 'markdown') {
    return 'textarea';
  }
  if (lowerType === 'text' || lowerType === 'string') return 'text';

  const lowerName = name.toLowerCase();
  if (
    lowerName.includes('json') ||
    lowerName.includes('schema') ||
    lowerName.includes('manifest')
  ) {
    return 'json';
  }
  if (
    lowerName.includes('threshold') ||
    lowerName.includes('limit') ||
    lowerName.includes('score') ||
    lowerName.includes('count') ||
    lowerName.includes('flops')
  ) {
    return 'number';
  }
  if (
    lowerName.includes('context') ||
    lowerName.includes('payload') ||
    lowerName.includes('artifact') ||
    lowerName.includes('transcript') ||
    lowerName.includes('policy') ||
    lowerName.includes('evidence') ||
    lowerName.includes('summary') ||
    lowerName.includes('criteria')
  ) {
    return 'textarea';
  }
  return 'text';
}

/**
 * Parses placeholders in both double-brace and single-bracket syntax:
 * - {{variable}}, {{variable:default value}}, {{variable | textarea}}
 * - {topic}, {tone}, {risk_tier: Tier-1}
 * Tracks line numbers, occurrence counts, default values, and inferred UI input types.
 */
export function parsePromptPlaceholders(promptText: string): ParsedPromptPlaceholdersResult {
  const map = new Map<string, PromptPlaceholderField>();
  const rawTags: string[] = [];
  let totalOccurrences = 0;

  if (!promptText) {
    return { fields: [], totalOccurrences: 0, rawTags: [] };
  }

  const lines = promptText.split('\n');
  const tagRegex = new RegExp(PROMPT_VARIABLE_TAG_REGEX.source, 'g');

  lines.forEach((line, lineIdx) => {
    const lineNum = lineIdx + 1;
    let match: RegExpExecArray | null;
    tagRegex.lastIndex = 0;

    while ((match = tagRegex.exec(line)) !== null) {
      const fullTag = match[0];
      const isDouble = match[1] !== undefined;
      const inner = (match[1] ?? match[2] ?? '').trim();
      if (!inner) continue;

      // Guard against accidental single-brace match directly after '{' or before '}'
      if (!isDouble) {
        const prevChar = match.index > 0 ? line[match.index - 1] : '';
        const nextChar = line[match.index + fullTag.length] || '';
        if (prevChar === '{' || nextChar === '}') continue;
      }

      rawTags.push(fullTag);
      totalOccurrences += 1;

      // Support name | type : default or name:default
      let namePart = inner;
      let explicitType = '';
      let defaultVal = '';

      const colonIdx = inner.indexOf(':');
      const pipeIdx = inner.indexOf('|');

      if (pipeIdx !== -1 && (colonIdx === -1 || pipeIdx < colonIdx)) {
        namePart = inner.slice(0, pipeIdx).trim();
        const remainder = inner.slice(pipeIdx + 1).trim();
        const remColon = remainder.indexOf(':');
        if (remColon !== -1) {
          explicitType = remainder.slice(0, remColon).trim();
          defaultVal = remainder.slice(remColon + 1).trim();
        } else {
          explicitType = remainder;
        }
      } else if (colonIdx !== -1) {
        namePart = inner.slice(0, colonIdx).trim();
        defaultVal = inner.slice(colonIdx + 1).trim();
      }

      const cleanName = namePart.replace(/[^a-zA-Z0-9_.-]/g, '');
      if (!cleanName) continue;

      const tokenStyle: 'single' | 'double' = isDouble ? 'double' : 'single';
      const existing = map.get(cleanName);
      if (existing) {
        existing.occurrences += 1;
        if (!existing.rawTokens.includes(fullTag)) {
          existing.rawTokens.push(fullTag);
        }
        if (!existing.lineNumbers.includes(lineNum)) {
          existing.lineNumbers.push(lineNum);
        }
        if (!existing.defaultValue && defaultVal) {
          existing.defaultValue = defaultVal;
        }
        if (existing.syntaxStyle !== tokenStyle) {
          existing.syntaxStyle = 'mixed';
        }
      } else {
        const inputType = inferInputType(cleanName, explicitType);
        map.set(cleanName, {
          name: cleanName,
          rawTokens: [fullTag],
          defaultValue: defaultVal,
          inputType,
          occurrences: 1,
          lineNumbers: [lineNum],
          syntaxStyle: tokenStyle,
          hint: defaultVal
            ? `Default: ${defaultVal}`
            : inputType === 'textarea'
            ? 'Multi-line context / evidence payload'
            : inputType === 'number'
            ? 'Numeric parameter'
            : inputType === 'json'
            ? 'Structured JSON object or array'
            : `Test value for ${cleanName}`,
        });
      }
    }
  });

  return {
    fields: Array.from(map.values()),
    totalOccurrences,
    rawTags,
  };
}

/**
 * Returns placeholder fields that do not yet have a non-empty bound value or default value.
 */
export function findUnresolvedPlaceholders(
  promptText: string,
  values: Record<string, string>
): PromptPlaceholderField[] {
  const { fields } = parsePromptPlaceholders(promptText);
  return fields.filter((f) => !(values[f.name] || '').trim() && !f.defaultValue);
}

/**
 * Replaces every recognized placeholder token ({{var}}, {var}, {{var:default}}, {var | type})
 * with user-provided values or explicit default values.
 */
export function interpolatePromptPlaceholders(
  promptText: string,
  values: Record<string, string>,
  parsedFields?: PromptPlaceholderField[]
): string {
  const fields = parsedFields || parsePromptPlaceholders(promptText).fields;
  let rendered = promptText;

  fields.forEach((field) => {
    const provided = values[field.name];
    const resolved =
      provided !== undefined && provided !== '' ? provided : field.defaultValue || '';
    if (!resolved) return;

    field.rawTokens.forEach((rawToken) => {
      rendered = rendered.split(rawToken).join(resolved);
    });
  });

  // Also interpolate any simple {{key}} or {key} pairs passed directly
  Object.entries(values).forEach(([key, val]) => {
    if (val === undefined || val === '') return;
    const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    rendered = rendered.replace(new RegExp(`\\{\\{\\s*${escaped}\\s*\\}\\}`, 'g'), val);
    rendered = rendered.replace(new RegExp(`(?<!\\{)\\{${escaped}\\}(?!\\})`, 'g'), val);
  });

  return rendered;
}
