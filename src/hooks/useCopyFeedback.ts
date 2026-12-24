import { useEffect, useState } from "react";

export function useCopyFeedback() {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  useEffect(() => {
    if (!copiedId) return;
    const timeout = window.setTimeout(() => setCopiedId(null), 1600);
    return () => window.clearTimeout(timeout);
  }, [copiedId]);
  return { copiedId, setCopiedId };
}
