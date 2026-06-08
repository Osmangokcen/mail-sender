import { useState, useEffect } from 'react';
import { organizationService } from '@/services/organizationService';

// Global cache map to store Object URLs by orgCode
// This persists across component mounts but clears on page refresh
export const logoCache = new Map<string, string>();

/** Helper to clear a specific logo from cache (e.g. after update) */
export const clearLogoCache = (orgCode: string) => {
  const url = logoCache.get(orgCode);
  if (url) {
    URL.revokeObjectURL(url);
    logoCache.delete(orgCode);
  }
};

interface SecureOrgLogoProps {
  orgCode: string;
  orgName: string;
  hasLogo?: boolean;
  className?: string;
  fallbackClassName?: string;
}

export function SecureOrgLogo({ orgCode, orgName, hasLogo = true, className = "w-full h-full object-cover", fallbackClassName = "w-full h-full flex items-center justify-center bg-primary/5 text-primary font-bold" }: SecureOrgLogoProps) {
  // Try to initialize from cache for instant display
  const [imgUrl, setImgUrl] = useState<string | null>(logoCache.get(orgCode) || null);
  const [isLoading, setIsLoading] = useState(!logoCache.has(orgCode) && hasLogo);
  const [error, setError] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const fetchLogo = async () => {
      // If we already have it in cache, don't show loading state but we could optionally re-fetch in background
      if (logoCache.has(orgCode)) {
        setIsLoading(false);
        setImgUrl(logoCache.get(orgCode)!);
        return;
      }

      setIsLoading(true);
      setError(false);
      try {
        const blob = await organizationService.getOrganizationLogoBlob(orgCode);
        
        if (blob.size < 100) { 
           throw new Error("Invalid image");
        }

        const objectUrl = URL.createObjectURL(blob);
        
        // Save to cache
        logoCache.set(orgCode, objectUrl);

        if (isMounted) {
          setImgUrl(objectUrl);
        }
      } catch (err) {
        console.error(`Logo loading failed for ${orgCode}:`, err);
        if (isMounted) {
          setError(true);
          setImgUrl(null);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    if (orgCode && hasLogo) {
      fetchLogo();
    } else {
      setIsLoading(false);
      setImgUrl(null);
    }

    return () => {
      isMounted = false;
      // Note: We don't revoke URL here because it's stored in the global cache map
      // It stays valid for the session.
    };
  }, [orgCode, hasLogo]);

  // Loading state placeholder (no spinner, just initial)
  if (isLoading && !imgUrl) {
    return (
      <div className={fallbackClassName}>
        <span className="animate-pulse">{orgName.charAt(0).toUpperCase()}</span>
      </div>
    );
  }

  // Error or no logo state
  if (error || !imgUrl) {
    return (
      <div className={fallbackClassName}>
        <span>{orgName.charAt(0).toUpperCase()}</span>
      </div>
    );
  }

  return (
    <img 
      src={imgUrl} 
      alt={orgName} 
      className={className}
      onError={() => {
        setError(true);
        logoCache.delete(orgCode); // Clear failing cache entry
      }}
    />
  );
}
