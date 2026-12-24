import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";

export function DiaryIllustration({
  src,
  className,
}: {
  src: string;
  className: string;
}) {
  const reduced = useReducedMotion();
  const [loaded, setLoaded] = useState(false);
  return (
    <motion.img
      src={src}
      loading="lazy"
      alt="日記の本文から生成したイラスト"
      className={className}
      onLoad={() => setLoaded(true)}
      onError={() => setLoaded(true)}
      animate={
        loaded || reduced
          ? { opacity: 1, filter: "blur(0px)" }
          : { opacity: 0, filter: "blur(10px)" }
      }
      initial={false}
      transition={{ duration: reduced ? 0 : 0.4, ease: "easeOut" }}
    />
  );
}
