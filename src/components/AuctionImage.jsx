import { useEffect, useMemo, useState } from 'react';
import { fallbackImage, getAuctionImageCandidates, toImageSrc } from '../utils/image';

export default function AuctionImage({
  auction = null,
  title = '',
  image = '',
  images = undefined,
  src = '',
  type = 'auction',
  alt = 'auction',
  className = '',
  style,
  ...props
}) {
  const { onError, ...imageProps } = props;
  const candidates = useMemo(() => {
    if (type === 'hero' && src) return [toImageSrc(src), fallbackImage];
    if (src) return [toImageSrc(src), fallbackImage];

    const imageAuction = {
      ...(auction || {}),
      title: title || auction?.title || '',
      image: image || auction?.image || '',
      images: images ?? auction?.images
    };

    return getAuctionImageCandidates(imageAuction);
  }, [auction, image, images, src, title, type]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const candidateKey = candidates.join('|');
  const currentSrc = candidates[currentIndex] || fallbackImage;

  useEffect(() => {
    setCurrentIndex(0);
  }, [candidateKey]);

  console.log('[AuctionImage] Rendering image path:', currentSrc);

  const handleImageError = (event) => {
    onError?.(event);

    if (currentIndex < candidates.length - 1) {
      setCurrentIndex((index) => index + 1);
      return;
    }

    event.currentTarget.onerror = null;
    event.currentTarget.src = fallbackImage;
  };

  return (
    <img
      src={currentSrc}
      alt={alt}
      className={`auction-image ${className}`.trim()}
      style={style}
      onError={handleImageError}
      {...imageProps}
    />
  );
}
