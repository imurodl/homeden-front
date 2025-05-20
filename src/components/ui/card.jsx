import React from 'react';

const Card = ({ className, ...props }) => {
  return (
    <div className={`bg-white shadow-md rounded-lg overflow-hidden ${className}`} {...props} />
  );
};

const CardHeader = ({ className, ...props }) => {
  return (
    <div className={`p-4 border-b ${className}`} {...props} />
  );
};

const CardTitle = ({ className, ...props }) => {
  return (
    <h3 className={`font-semibold text-lg ${className}`} {...props} />
  );
};

const CardContent = ({ className, ...props }) => {
  return (
    <div className={`p-4 ${className}`} {...props} />
  );
};

const CardFooter = ({ className, ...props }) => {
  return (
    <div className={`p-4 border-t flex justify-end space-x-2 ${className}`} {...props} />
  );
};

export { Card, CardHeader, CardTitle, CardContent, CardFooter }; 