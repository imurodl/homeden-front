import React from 'react';

const RadioGroup = React.forwardRef(({ className, ...props }, ref) => {
  return (
    <div className={`flex space-x-4 ${className}`} {...props} ref={ref} />
  );
});

RadioGroup.displayName = "RadioGroup";

const RadioGroupItem = React.forwardRef(({ className, id, ...props }, ref) => {
  return (
    <div className="flex items-center">
      <input
        type="radio"
        id={id}
        className={`h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 ${className}`}
        ref={ref}
        {...props}
      />
    </div>
  );
});

RadioGroupItem.displayName = "RadioGroupItem";

export { RadioGroup, RadioGroupItem }; 