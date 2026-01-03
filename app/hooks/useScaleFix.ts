"use client";

import { useEffect } from 'react';

export function useScaleFix() {
  useEffect(() => {
    // Fix untuk hot reload scaling
    const fixScaling = () => {
      // Reset semua transform
      document.querySelectorAll('*').forEach(el => {
        if (el instanceof HTMLElement) {
          const style = window.getComputedStyle(el);
          const transform = style.transform;
          const scale = style.scale;
          
          if (transform && transform !== 'none' && !transform.includes('scale(1)')) {
            el.style.transform = 'scale(1)';
            el.classList.add('scale-reset');
          }
          
          if (scale && scale !== '1') {
            el.style.scale = '1';
            el.classList.add('scale-reset');
          }
        }
      });
    };

    // Jalankan segera
    fixScaling();
    
    // Jalankan setelah animasi/transisi
    const timeoutId = setTimeout(fixScaling, 100);
    
    // Setup untuk hot reload
    if (process.env.NODE_ENV === 'development' && module.hot) {
      module.hot.addDisposeHandler(() => {
        fixScaling();
      });
      
      module.hot.addStatusHandler((status) => {
        if (status === 'idle') {
          setTimeout(fixScaling, 50);
        }
      });
    }

    return () => {
      clearTimeout(timeoutId);
    };
  }, []);
}