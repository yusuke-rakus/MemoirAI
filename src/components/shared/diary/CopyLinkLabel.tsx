import { Check, Copy } from "lucide-react";

export function CopyLinkLabel({ copied }: { copied: boolean }) {
  const Icon = copied ? Check : Copy;
  return (
    <>
      <Icon
        aria-hidden="true"
        className="motion-safe:animate-in motion-safe:duration-150 motion-safe:fade-in motion-safe:zoom-in-75"
      />
      <span className="min-w-0">
        {copied ? "コピーしました" : "リンクをコピー"}
      </span>
    </>
  );
}
