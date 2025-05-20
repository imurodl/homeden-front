import React from 'react';

const Grid = ({ className, ...props }) => {
  return (
    <div className={`grid ${className}`} {...props} />
  );
};

const GridItem = ({ className, ...props }) => {
  return (
    <div className={className} {...props} />
  );
};

export { Grid, GridItem }; 