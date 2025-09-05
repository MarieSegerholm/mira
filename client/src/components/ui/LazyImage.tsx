import { useState, useRef, useEffect } from 'react';

interface LazyImageProps {
  src: string;
  alt: string;
  className?: string;
  loading?: 'lazy' | 'eager';
  width?: number | string;
  height?: number | string;
  onLoad?: () => void;
}

export function LazyImage({ 
  src, 
  alt, 
  className = '', 
  loading = 'lazy',
  width,
  height,
  onLoad 
}: LazyImageProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      { 
        rootMargin: '50px',
        threshold: 0.1
      }
    );

    if (imgRef.current) {
      observer.observe(imgRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const handleLoad = () => {
    setIsLoaded(true);
    onLoad?.();
  };

  return (
    <div 
      className={`inline-block ${className}`}
      style={{ width, height }}
    >
      {/* Placeholder during loading */}
      {!isLoaded && (
        <div 
          className="bg-gray-200 animate-pulse"
          style={{ 
            width: width || '100%', 
            height: height || '100px',
            minHeight: height || '100px'
          }}
          aria-label={`Laddar ${alt}...`}
        />
      )}
      
      {/* Actual image - only load when in viewport */}
      {isInView && (
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          loading={loading}
          className={`transition-opacity duration-300 ${
            isLoaded ? 'opacity-100' : 'opacity-0'
          }`}
          style={{ 
            width: width || 'auto', 
            height: height || 'auto',
            display: isLoaded ? 'block' : 'none'
          }}
          onLoad={handleLoad}
          decoding="async"
        />
      )}
    </div>
  );
}