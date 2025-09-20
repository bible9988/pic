import React from 'react';

const BrushIcon: React.FC<{ className?: string }> = ({ className }) => (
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
    <path d="m9.06 11.9 3.42-3.42a5.5 5.5 0 0 1 7.78 7.78L16.84 19.7a2.83 2.83 0 0 1-4 0L3.42 10.28a2.83 2.83 0 0 1 0-4l3.58-3.58a5.5 5.5 0 0 1 7.78 7.78l-3.42 3.42"/>
    <path d="m14.9 13.07 5.09-5.09"/>
  </svg>
);

export default BrushIcon;
