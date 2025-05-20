import React from 'react';

const Dialog = ({ open, onOpenChange, children }) => {
  if (!open) return null;
  
  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onOpenChange(false);
    }
  };
  
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50"
      onClick={handleBackdropClick}
    >
      {children}
    </div>
  );
};

const DialogTrigger = ({ children, onClick, ...props }) => {
  return React.cloneElement(children, {
    onClick,
    ...props,
  });
};

const DialogContent = ({ className, children, ...props }) => {
  return (
    <div
      className={`bg-white rounded-lg shadow-lg p-6 w-full max-w-md mx-auto max-h-[85vh] overflow-y-auto ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

const DialogHeader = ({ className, ...props }) => {
  return <div className={`mb-4 ${className}`} {...props} />;
};

const DialogTitle = ({ className, ...props }) => {
  return <h2 className={`text-xl font-bold ${className}`} {...props} />;
};

const DialogFooter = ({ className, ...props }) => {
  return (
    <div
      className={`flex justify-end space-x-2 mt-6 pt-4 border-t ${className}`}
      {...props}
    />
  );
};

export {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
}; 