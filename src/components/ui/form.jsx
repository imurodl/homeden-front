import React from 'react';

const Form = React.forwardRef(({ className, ...props }, ref) => {
  return (
    <form ref={ref} className={className} {...props} />
  );
});

Form.displayName = "Form";

const FormField = ({ children, ...props }) => {
  return <div {...props}>{children}</div>;
};

const FormItem = ({ className, ...props }) => {
  return <div className={`space-y-2 ${className}`} {...props} />;
};

const FormLabel = React.forwardRef(({ className, ...props }, ref) => {
  return (
    <label
      ref={ref}
      className={`text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 ${className}`}
      {...props}
    />
  );
});

FormLabel.displayName = "FormLabel";

const FormControl = ({ className, ...props }) => {
  return <div className={`mt-2 ${className}`} {...props} />;
};

const FormMessage = React.forwardRef(({ className, children, ...props }, ref) => {
  return (
    <p
      ref={ref}
      className={`text-sm font-medium text-red-500 ${className}`}
      {...props}
    >
      {children}
    </p>
  );
});

FormMessage.displayName = "FormMessage";

export { Form, FormField, FormItem, FormLabel, FormControl, FormMessage }; 