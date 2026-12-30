import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import type { Lang } from '../types';

interface CopyButtonProps {
  text: string;
  lang: Lang;
  label?: string;
  className?: string;
  size?: 'sm' | 'md';
}

export function CopyButton({ text, lang, label, className = '', size = 'sm' }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const defaultLabel = label ?? (lang === 'fr' ? 'Copier' : 'Copy');
  const copiedLabel = lang === 'fr' ? 'Copié' : 'Copied';
  const paddingClass = size === 'sm' ? 'px-3 py-1.5 text-xs' : 'px-4 py-2 text-sm';

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`inline-flex items-center gap-1.5 font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${paddingClass} ${className}`}
    >
      {copied ? (
        <Check className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
      ) : (
        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
      )}
      <span>{copied ? copiedLabel : defaultLabel}</span>
    </button>
  );
}
