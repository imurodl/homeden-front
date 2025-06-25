import React, { useEffect, useRef } from "react";
import twemoji from "twemoji";

export const EmojiText = ({ children, className = "", style = {} }) => {
  const ref = useRef(null);

  useEffect(() => {
    if (ref.current) {
      twemoji.parse(ref.current, {
        folder: "svg",
        ext: ".svg",
        className: "twemoji",
      });
    }
  }, [children]);

  return (
    <span ref={ref} className={className} style={style}>
      {children}
    </span>
  );
};