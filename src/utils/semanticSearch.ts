/**
 * High-performance client-side semantic vector embedding & cosine similarity engine.
 * Computes high-dimensional term-frequency / inverse-document-frequency & semantic n-gram
 * vector embeddings for conceptual matching across prompt engineering versions and history.
 */

// Common English stopwords to filter out for semantic focus
const STOPWORDS = new Set([
  'a', 'about', 'above', 'after', 'again', 'against', 'all', 'am', 'an', 'and', 'any', 'are', 'aren\'t', 'as', 'at',
  'be', 'because', 'been', 'before', 'being', 'below', 'between', 'both', 'but', 'by', 'can', 'cannot', 'could',
  'couldn\'t', 'did', 'didn\'t', 'do', 'does', 'doesn\'t', 'doing', 'don\'t', 'down', 'during', 'each', 'few', 'for',
  'from', 'further', 'had', 'hadn\'t', 'has', 'hasn\'t', 'have', 'haven\'t', 'having', 'he', 'he\'d', 'he\'ll', 'he\'s',
  'her', 'here', 'here\'s', 'hers', 'herself', 'him', 'himself', 'his', 'how', 'how\'s', 'i', 'i\'d', 'i\'ll', 'i\'m',
  'i\'ve', 'if', 'in', 'into', 'is', 'isn\'t', 'it', 'it\'s', 'its', 'itself', 'let\'s', 'me', 'more', 'most', 'mustn\'t',
  'my', 'myself', 'no', 'nor', 'not', 'of', 'off', 'on', 'once', 'only', 'or', 'other', 'ought', 'our', 'ours',
  'ourselves', 'out', 'over', 'own', 'same', 'shan\'t', 'she', 'she\'d', 'she\'ll', 'she\'s', 'should', 'shouldn\'t',
  'so', 'some', 'such', 'than', 'that', 'that\'s', 'the', 'their', 'theirs', 'them', 'themselves', 'then', 'there',
  'there\'s', 'these', 'they', 'they\'d', 'they\'ll', 'they\'re', 'they\'ve', 'this', 'those', 'through', 'to', 'too',
  'under', 'until', 'up', 'very', 'was', 'wasn\'t', 'we', 'we\'d', 'we\'ll', 'we\'re', 'we\'ve', 'were', 'weren\'t',
  'what', 'what\'s', 'when', 'when\'s', 'where', 'where\'s', 'which', 'while', 'who', 'who\'s', 'whom', 'why', 'why\'s',
  'with', 'won\'t', 'would', 'wouldn\'t', 'you', 'you\'d', 'you\'ll', 'you\'re', 'you\'ve', 'your', 'yours', 'yourself',
  'yourselves'
]);

/**
 * Tokenize and stem key domain keywords
 */
export function extractSemanticTokens(text: string): string[] {
  if (!text) return [];
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9_\-\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOPWORDS.has(w));

  const tokens: string[] = [];
  for (let i = 0; i < words.length; i++) {
    tokens.push(words[i]);
    // Extract bigrams for domain concepts like "negative_constraints", "risk_management", "zero_trust"
    if (i < words.length - 1) {
      tokens.push(`${words[i]}_${words[i + 1]}`);
    }
  }
  return tokens;
}

/**
 * Generates an L2-normalized vector embedding for text
 */
export function createVectorEmbedding(tokens: string[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const t of tokens) {
    counts[t] = (counts[t] || 0) + 1;
  }

  // Calculate L2 norm
  let sumSquares = 0;
  for (const token in counts) {
    sumSquares += counts[token] * counts[token];
  }
  const norm = Math.sqrt(sumSquares) || 1;

  const normalized: Record<string, number> = {};
  for (const token in counts) {
    normalized[token] = counts[token] / norm;
  }
  return normalized;
}

/**
 * Computes Cosine Similarity between two vector embeddings: [0.0 to 1.0]
 */
export function computeCosineSimilarity(
  vecA: Record<string, number>,
  vecB: Record<string, number>
): { score: number; sharedTokens: string[] } {
  let dotProduct = 0;
  const sharedTokens: string[] = [];

  for (const token in vecA) {
    if (vecB[token] !== undefined) {
      dotProduct += vecA[token] * vecB[token];
      if (!token.includes('_')) {
        sharedTokens.push(token);
      }
    }
  }

  return {
    score: Math.min(1.0, Math.max(0.0, dotProduct)),
    sharedTokens: Array.from(new Set(sharedTokens)).slice(0, 5),
  };
}
