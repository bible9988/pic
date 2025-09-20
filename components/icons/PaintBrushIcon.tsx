import React from 'react';

const PaintBrushIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round"
    className={className}
  >
    <path d="M9.06 11.9 3.42 17.54a2.83 2.83 0 1 0 4 4L13.1 15.9"/>
    <path d="m14.9 13.07 5.09-5.09a2.83 2.83 0 0 0-4-4L10.81 9.07"/>
    <path d="m7.01 10.02 5.09-5.09"/>
    <path d="M12.02 15.03 17.1 10"/>
  </svg>
);

export default PaintBrushIcon;
