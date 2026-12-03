import { Check, Copy } from 'lucide-react';
import { useEffect, useState } from 'react';

type CopyState = 'idle' | 'copied' | 'failed';

/** Copies text and confirms for a moment. Rendered with the caller's class so it fits its context. */
export function CopyButton({ text, className, label = 'คัดลอก' }: { text: string; className?: string; label?: string }) {
  const [state, setState] = useState<CopyState>('idle');

  useEffect(() => {
    if (state === 'idle') return;
    const timer = setTimeout(() => setState('idle'), 1600);
    return () => clearTimeout(timer);
  }, [state]);

  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        // Embedded or insecure pages can refuse clipboard access; say so instead of failing silently
        navigator.clipboard.writeText(text).then(
          () => setState('copied'),
          () => setState('failed'),
        );
      }}
    >
      {state === 'copied' ? <Check aria-hidden /> : <Copy aria-hidden />}
      <span aria-live="polite">{state === 'copied' ? 'คัดลอกแล้ว' : state === 'failed' ? 'คัดลอกไม่ได้' : label}</span>
    </button>
  );
}
