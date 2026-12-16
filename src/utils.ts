import Handlebars from 'handlebars';
import { PromptTemplate } from './types';

export function extractVariables(content: string): string[] {
  const regex = /\{\{([^{}]+)\}\}/g;
  const matches = [...content.matchAll(regex)];
  const variables = matches
    .map(match => match[1].replace(/^(#if |#each |this)/, "").trim().split(" ")[0])
    .filter(v => !['/if', 'else', '/each'].includes(v) && !v.startsWith('#') && !v.startsWith('/') && !v.startsWith('^'));
  return Array.from(new Set(variables));
}

export function generatePrompt(content: string, values: Record<string, string>): string {
  try {
    const template = Handlebars.compile(content, { noEscape: true });
    return template(values);
  } catch (e) {
    console.error("Handlebars compilation error:", e);
    // Fallback to simple replacement if there's a syntax error
    return content.replace(/\{\{([^}]+)\}\}/g, (match, p1) => {
      const key = p1.trim();
      return values[key] !== undefined && values[key] !== '' ? values[key] : match;
    });
  }
}

export function validateHandlebars(content: string): string | null {
  try {
    Handlebars.compile(content);
    return null;
  } catch (e: any) {
    return e.message || 'Syntax error';
  }
}

export function generateId(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

export function checkCircularDependencies(templates: PromptTemplate[]): string[][] {
  const graph: Record<string, string[]> = {};
  
  // Build graph nodes
  templates.forEach(t => {
    const content = t.versions.find(v => v.id === t.currentVersionId)?.content || "";
    const vars = extractVariables(content);
    vars.forEach(v => {
      const nodeId = `${t.id}:${v}`;
      graph[nodeId] = [];
      const link = t.variableLinks?.[v];
      if (link) {
        if (typeof link === 'string') {
           graph[nodeId].push(`${t.id}:${link}`);
        } else if (typeof link === 'object' && link.type === 'template') {
           graph[nodeId].push(`${link.templateId}:${link.variable}`);
        }
      }
    });
  });

  const visited = new Set<string>();
  const recursionStack = new Set<string>();
  const currentPath: string[] = [];
  const cycles: string[][] = [];

  function dfs(node: string) {
    visited.add(node);
    recursionStack.add(node);
    currentPath.push(node);

    const neighbors = graph[node] || [];
    for (const neighbor of neighbors) {
      if (!visited.has(neighbor)) {
        dfs(neighbor);
      } else if (recursionStack.has(neighbor)) {
        const cycleStartIndex = currentPath.indexOf(neighbor);
        cycles.push([...currentPath.slice(cycleStartIndex), neighbor]);
      }
    }

    recursionStack.delete(node);
    currentPath.pop();
  }

  for (const node of Object.keys(graph)) {
    if (!visited.has(node)) {
      dfs(node);
    }
  }

  return cycles;
}

class SafeStorage {
  private memoryStorage: Record<string, string> = {};

  getItem(key: string): string | null {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        return window.localStorage.getItem(key);
      }
    } catch (e) {
      // Access denied / SecurityError in sandboxed iframe
    }
    return this.memoryStorage[key] !== undefined ? this.memoryStorage[key] : null;
  }

  setItem(key: string, value: string): void {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(key, value);
        return;
      }
    } catch (e) {
      // Access denied / SecurityError in sandboxed iframe
    }
    this.memoryStorage[key] = String(value);
  }

  removeItem(key: string): void {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.removeItem(key);
        return;
      }
    } catch (e) {
      // Access denied / SecurityError in sandboxed iframe
    }
    delete this.memoryStorage[key];
  }

  clear(): void {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.clear();
        return;
      }
    } catch (e) {
      // Access denied / SecurityError in sandboxed iframe
    }
    this.memoryStorage = {};
  }
}

export const safeStorage = new SafeStorage();


