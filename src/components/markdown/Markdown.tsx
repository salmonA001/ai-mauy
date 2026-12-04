import 'katex/dist/katex.min.css';
import { isValidElement, memo, type ReactNode } from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import rehypeKatex from 'rehype-katex';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import { cx } from '../../lib/cx';
import { CopyButton } from './CopyButton';
import styles from './Markdown.module.css';
import { languageNames, rehypeCode } from './rehypeCode';

const remarkPlugins = [remarkGfm, remarkMath];
const rehypePlugins = [rehypeCode, rehypeKatex];

function textOf(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(textOf).join('');
  if (isValidElement<{ children?: ReactNode }>(node)) return textOf(node.props.children);
  return '';
}

const components: Components = {
  pre({ children }) {
    const code = isValidElement<{ className?: string; children?: ReactNode }>(children) ? children : null;
    const language = /language-(\w+)/.exec(code?.props.className ?? '')?.[1];
    const text = textOf(code?.props.children).replace(/\n$/, '');
    return (
      <div className={styles.code}>
        <div className={styles.codeHeader}>
          <span>{language ? (languageNames[language] ?? language) : 'โค้ด'}</span>
          <CopyButton text={text} className={styles.copy} label="คัดลอกโค้ด" />
        </div>
        <pre>{children}</pre>
      </div>
    );
  },
  table({ children }) {
    return (
      <div className={styles.tableWrap}>
        <table>{children}</table>
      </div>
    );
  },
  // Answers come from Claude: only secure web links become links
  a({ href, children }) {
    if (!href?.startsWith('https://')) return <span>{children}</span>;
    return (
      <a href={href} target="_blank" rel="noreferrer">
        {children}
      </a>
    );
  },
};

/** Renders tutor answers and lesson content: GFM, KaTeX math and highlighted code. */
export const Markdown = memo(function Markdown({ children, className }: { children: string; className?: string }) {
  return (
    <div className={cx(styles.prose, className)}>
      <ReactMarkdown remarkPlugins={remarkPlugins} rehypePlugins={rehypePlugins} components={components}>
        {children}
      </ReactMarkdown>
    </div>
  );
});
