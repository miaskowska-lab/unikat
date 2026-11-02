"use client";

import { useState } from "react";

export function CopyLink({ url, label }: { url: string; label: string }) {
  const [copied, setCopied] = useState(false);
  const webcal = url.replace(/^https?:/, "webcal:");
  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" className="btn" onClick={async () => {
        await navigator.clipboard.writeText(url);
        setCopied(true);
      }}>{copied ? "OK" : label}</button>
      <a href={webcal} className="btn-ghost">Apple / iPhone</a>
    </div>
  );
}
