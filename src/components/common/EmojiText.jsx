import React from "react";
import Twemoji from "react-twemoji";

export const EmojiText = ({ children, className = "", style = {} }) => {
  return (
    <Twemoji options={{ className: "twemoji" }}>
      <span className={className} style={style}>
        {children}
      </span>
    </Twemoji>
  );
};