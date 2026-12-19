'use client';

import { useState } from 'react';
import { useLanguage } from '@/lib/LanguageContext';

interface ShareButtonProps {
  className?: string;
  label?: string;
}

/**
 * Shares the current page when the device supports the Web Share API
 * (most Korean mobile browsers), otherwise copies the link to the clipboard.
 * Alongside it, always shows an X (Twitter) share button and a copy-link
 * button so sharing works the same on mobile and desktop.
 */
export default function ShareButton({ className = '', label }: ShareButtonProps) {
  const { t } = useLanguage();
  const [copied, setCopied] = useState(false);

  // Canonical page URL without query strings or hashes.
  const getShareUrl = () => {
    if (typeof window === 'undefined') return 'https://sajuopen.com';
    return `${window.location.origin}${window.location.pathname}`;
  };

  const showCopied = () => {
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const copyLink = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      showCopied();
    } catch {
      window.prompt(t.fortune.share.manualCopy, url);
    }
  };

  const handleShare = async () => {
    const url = getShareUrl();
    const shareData = {
      title: t.fortune.share.title,
      text: t.fortune.share.text,
      url,
    };

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share(shareData);
        return;
      } catch (error) {
        // The user closed the share sheet: leave it at that.
        if (error instanceof Error && error.name === 'AbortError') return;
      }
    }

    await copyLink(url);
  };

  const handleXShare = () => {
    const url = getShareUrl();
    const intent =
      'https://twitter.com/intent/tweet' +
      `?text=${encodeURIComponent(t.fortune.share.text)}` +
      `&url=${encodeURIComponent(url)}`;
    window.open(intent, '_blank', 'noopener,noreferrer');
  };

  const handleCopy = async () => {
    await copyLink(getShareUrl());
  };

  return (
    <div className={`grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-stretch ${className}`}>
      <button
        type="button"
        onClick={handleShare}
        className="col-span-2 sm:flex-1 min-w-0 font-semibold py-3 px-4 rounded-full border-2 border-purple-500 text-purple-700 bg-white hover:bg-purple-50 transition-all text-sm sm:text-base leading-snug"
      >
        {copied ? `✅ ${t.fortune.share.copiedShort}` : label || t.fortune.share.button}
      </button>
      <button
        type="button"
        onClick={handleXShare}
        className="min-w-0 sm:flex-none whitespace-nowrap font-semibold py-3 px-4 rounded-full border-2 border-gray-900 text-white bg-gray-900 hover:bg-gray-700 transition-all text-sm leading-snug"
      >
        {t.fortune.share.xShare}
      </button>
      <button
        type="button"
        onClick={handleCopy}
        className="min-w-0 sm:flex-none whitespace-nowrap font-semibold py-3 px-4 rounded-full border-2 border-purple-300 text-purple-700 bg-white hover:bg-purple-50 transition-all text-sm leading-snug"
      >
        {copied ? `✅ ${t.fortune.share.copiedShort}` : t.fortune.share.copy}
      </button>
    </div>
  );
}
