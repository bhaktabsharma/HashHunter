import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import clsx from 'clsx';

interface CopyButtonProps {
  value: string;
  label?: string;
  className?: string;
}

export function CopyButton({ value, label = 'Copy', className }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard API can be denied (older browsers, insecure context).
      // Fail silently rather than throwing — copying is a convenience, not
      // critical functionality.
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      disabled={!value}
      className={clsx(
        'inline-flex items-center gap-1.5 rounded-lg border border-black/5 px-2.5 py-1.5 text-xs font-medium text-ink-secondary transition-colors disabled:cursor-not-allowed disabled:opacity-40',
        !copied && 'hover:bg-black/[0.03] dark:hover:bg-white/[0.04]',
        copied && 'border-brand-blue/30 bg-brand-blue-soft text-brand-blue-deep',
        'dark:border-white/5 dark:text-ink-secondary-dark',
        className,
      )}
    >
      {copied ? <Check size={13} /> : <Copy size={13} />}
      {copied ? 'Copied' : label}
    </button>
  );
}
