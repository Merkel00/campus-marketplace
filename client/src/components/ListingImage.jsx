import { useState } from 'react';

export default function ListingImage({ src, alt, size = 'card' }) {
  const [hasError, setHasError] = useState(false);
  const imageUrl = src?.trim();
  const shouldShowImage = imageUrl && !hasError;

  return (
    <div className={`listing-image listing-image--${size}`}>
      {shouldShowImage ? (
        <img src={imageUrl} alt={alt} onError={() => setHasError(true)} />
      ) : (
        <div className="listing-image__placeholder">
          <span>No image</span>
        </div>
      )}
    </div>
  );
}
