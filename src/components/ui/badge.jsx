import React from 'react';

const Badge = React.forwardRef(({ className, variant = "default", ...props }, ref) => {
  const variantStyles = {
    default: "bg-gray-100 text-gray-800 hover:bg-gray-200",
    outline: "text-gray-800 border border-gray-300 hover:bg-gray-100",
    secondary: "bg-gray-100 text-gray-800 hover:bg-gray-200",
    destructive: "bg-red-100 text-red-800 hover:bg-red-200",
  };

  return (
    <span
      ref={ref}
      className={`inline-flex items-center rounded-full border border-transparent px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 ${variantStyles[variant]} ${className}`}
      {...props}
    />
  );
});

Badge.displayName = "Badge";

export { Badge }; 