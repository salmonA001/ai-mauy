import type { Element, ElementContent, Root } from 'hast';
import bash from 'highlight.js/lib/languages/bash';
import javascript from 'highlight.js/lib/languages/javascript';
import python from 'highlight.js/lib/languages/python';
import typescript from 'highlight.js/lib/languages/typescript';
import { createLowlight } from 'lowlight';

/**
 * Syntax highlighting for fenced code, limited to the languages Muay teaches.
 * Registering grammars explicitly keeps every other highlight.js grammar out of the bundle.
 */
const lowlight = createLowlight({ python, javascript, typescript, bash });

export const languageNames: Record<string, string> = {
  python: 'Python',
  javascript: 'JavaScript',
  typescript: 'TypeScript',
  bash: 'Terminal',
};

function highlight(code: Element) {
  const classes = code.properties.className;
  const language = Array.isArray(classes)
    ? classes
        .map(String)
        .find((c) => c.startsWith('language-'))
        ?.slice('language-'.length)
    : undefined;
  if (!language || !lowlight.registered(language)) return;
  const source = code.children.map((child) => (child.type === 'text' ? child.value : '')).join('');
  code.children = lowlight.highlight(language, source).children as ElementContent[];
}

function walk(node: Root | Element) {
  for (const child of node.children) {
    if (child.type !== 'element') continue;
    if (node.type === 'element' && node.tagName === 'pre' && child.tagName === 'code') highlight(child);
    else walk(child);
  }
}

export function rehypeCode() {
  return (tree: Root) => walk(tree);
}
