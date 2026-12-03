import { Check, Copy } from 'lucide-react';
import { useEffect, useState } from 'react';

/** Copies text and confirms for a moment. Rendered with the caller's class so it fits its context. */
export function CopyButton({ text, className, label = 'คัดลอก' }: { text: string; className?: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(timer);
  }, [copied]);

  return (
    <button
      type="button"
      className={className}
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setCopied(true);
      }}
    >
      {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
      <span aria-live="polite">{copied ? 'คัดลอกแล้ว' : label}</span>
    </button>
  );
}
