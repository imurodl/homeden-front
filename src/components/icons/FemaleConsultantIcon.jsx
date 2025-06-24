/**
 * FemaleConsultantIcon
 * Custom SVG icon for female consultant with hair silhouette
 */
import React from 'react';

export const FemaleConsultantIcon = ({ size = 20, color = '#ec4899', ...props }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={color}
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path d="M12 2C9.5 2 7.5 4 7.5 6.5C7.5 7.5 7.8 8.4 8.3 9.1C7.5 9.5 6.8 10.1 6.3 10.8C5.5 9.8 4.5 9 3.5 8.5C3.8 7.8 4 7.2 4 6.5C4 4 2 2 0 2V3C1.4 3 2.5 4.1 2.5 5.5C2.5 6.9 1.4 8 0 8V9C1.5 9 2.8 9.5 3.8 10.3C3.3 11.2 3 12.3 3 13.5V16H5V13.5C5 11.8 6.3 10.5 8 10.5C8.3 10.5 8.6 10.5 8.9 10.6C9.4 11.7 10.6 12.5 12 12.5C13.4 12.5 14.6 11.7 15.1 10.6C15.4 10.5 15.7 10.5 16 10.5C17.7 10.5 19 11.8 19 13.5V16H21V13.5C21 12.3 20.7 11.2 20.2 10.3C21.2 9.5 22.5 9 24 9V8C22.6 8 21.5 6.9 21.5 5.5C21.5 4.1 22.6 3 24 3V2C22 2 20 4 20 6.5C20 7.2 20.2 7.8 20.5 8.5C19.5 9 18.5 9.8 17.7 10.8C17.2 10.1 16.5 9.5 15.7 9.1C16.2 8.4 16.5 7.5 16.5 6.5C16.5 4 14.5 2 12 2ZM12 3C13.9 3 15.5 4.6 15.5 6.5C15.5 8.4 13.9 10 12 10C10.1 10 8.5 8.4 8.5 6.5C8.5 4.6 10.1 3 12 3Z" />
      <circle cx="12" cy="19" r="2" />
      <path d="M9 16C9 16 9 18 12 18C15 18 15 16 15 16V14H9V16Z" />
    </svg>
  );
};

// Simpler alternative version with cleaner female silhouette
export const FemaleConsultantSimpleIcon = ({ size = 20, color = '#ec4899', ...props }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      {/* Hair */}
      <path 
        d="M12 2C9 2 6 4 6 7C6 7.5 6.1 8 6.3 8.5C5.5 9 5 10 5 11C5 12 5.5 13 6.5 13.5C7 15 8 16 9 16.5V18C9 19 10 20 12 20C14 20 15 19 15 18V16.5C16 16 17 15 17.5 13.5C18.5 13 19 12 19 11C19 10 18.5 9 17.7 8.5C17.9 8 18 7.5 18 7C18 4 15 2 12 2Z" 
        fill={color}
        opacity="0.9"
      />
      {/* Face */}
      <circle cx="12" cy="9" r="3" fill="#FDB5A6" />
      {/* Eyes */}
      <circle cx="10.5" cy="8.5" r="0.5" fill="#333" />
      <circle cx="13.5" cy="8.5" r="0.5" fill="#333" />
      {/* Smile */}
      <path 
        d="M10.5 10C10.5 10 11 10.5 12 10.5C13 10.5 13.5 10 13.5 10" 
        stroke="#333" 
        strokeWidth="0.5" 
        strokeLinecap="round"
        fill="none"
      />
      {/* Body/Shoulders */}
      <path 
        d="M8 15C8 14 9 13 12 13C15 13 16 14 16 15V20C16 21 15 22 12 22C9 22 8 21 8 20V15Z" 
        fill={color}
      />
    </svg>
  );
};