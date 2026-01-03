"use client";

import { ReactNode, useEffect, useRef } from 'react';

interface IconWrapperProps {
  children: ReactNode;
  className?: string;
  size?: number;
}

export default function IconWrapper({ 
  children, 
  className = '', 
  size = 24 
}: IconWrapperProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Reset scale pada setiap render
    if (ref.current) {
      const element = ref.current;
      element.style.transform = 'scale(1)';
      element.style.width = `${size}px`;
      element.style.height = `${size}px`;
      element.style.minWidth = `${size}px`;
      element.style.minHeight = `${size}px`;
      element.style.maxWidth = `${size}px`;
      element.style.maxHeight = `${size}px`;
      
      // Cleanup
      return () => {
        if (element) {
          element.style.transform = '';
          element.style.width = '';
          element.style.height = '';
        }
      };
    }
  }, [size]);

  return (
    <div 
      ref={ref}
      className={`icon-fix scale-reset ${className}`}
      style={{
        width: `${size}px`,
        height: `${size}px`,
        minWidth: `${size}px`,
        minHeight: `${size}px`,
        maxWidth: `${size}px`,
        maxHeight: `${size}px`,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',   
        flexShrink: 0,
      }}
    >
      {children}
    </div>
  );
}