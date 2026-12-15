"use client";

import { useState, useCallback, useRef, useEffect } from "react";

export function useCopyToClipboard(resetAfter = 2000) {
  const [copied, setCopied] = useState(false);

  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const resetTimer = useCallback(() => {
    if (timer.current) {
      clearTimeout(timer.current);
    }

    timer.current = setTimeout(() => {
      setCopied(false);
      timer.current = null;
    }, resetAfter);
  }, [resetAfter]);

  const copy = useCallback(
    async (text: string): Promise<boolean> => {
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(text);
        } else {
          const textarea = document.createElement("textarea");

          textarea.value = text;
          textarea.style.position = "fixed";
          textarea.style.left = "-9999px";
          textarea.style.top = "0";
          textarea.setAttribute("readonly", "");

          document.body.appendChild(textarea);
          textarea.select();

          const success = document.execCommand("copy");

          document.body.removeChild(textarea);

          if (!success) {
            throw new Error("Clipboard copy failed");
          }
        }

        setCopied(true);
        resetTimer();

        return true;
      } catch {
        setCopied(false);
        return false;
      }
    },
    [resetTimer],
  );

  useEffect(() => {
    return () => {
      if (timer.current) {
        clearTimeout(timer.current);
      }
    };
  }, []);

  return { copied, copy };
}
