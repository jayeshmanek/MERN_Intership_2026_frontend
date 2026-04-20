const API_ORIGIN = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/api\/?$/, '');
console.log('🌐 [ImageUtils] API_ORIGIN:', API_ORIGIN);
// console.log(auction.title, auction.images);
export const fallbackImage = '/images/default.png';

const publicImageFiles = [
  'Antique Wooden Clock.jpg',
  'Signed Sports Memorabilia.jpg',
  'Rare Book Collection.jpg',
  'Vintage.jpg',
  'antique-clock.jpg',
  'sports.jpg',
  'iphone.jpg',
  'gold.jpg',
  'watch.jpg',
  'car.jpg'
];

const titleImageMap = [
  { keywords: ['iphone'], file: 'iphone.jpg' },
  { keywords: ['gold'], file: 'gold.jpg' },
  { keywords: ['watch'], file: 'watch.jpg' },
  { keywords: ['car'], file: 'car.jpg' },
  { keywords: ['camera', 'vintage'], file: 'Vintage.jpg' },
  { keywords: ['clock', 'antique'], file: 'antique-clock.jpg' },
  { keywords: ['sports', 'memorabilia'], file: 'sports.jpg' },
  { keywords: ['book', 'rare'], file: 'Rare Book Collection.jpg' }
];

const publicImagePaths = ['/images/', '/default.png', '/e-auction-hero.svg'];

const toPublicImageSrc = (fileName) => encodeURI(`/images/${String(fileName || '').trim()}`);

const getImagePath = (value) => {
  if (typeof value === 'object' && value !== null) {
    return value.url || value.path || value.image || '';
  }

  return value || '';
};

const isPublicImagePath = (value) => publicImagePaths.some((path) => value.startsWith(path));

const normalizeForMatch = (value) =>
  String(value || '')
    .replace(/\.[a-z0-9]+$/i, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

const getTokens = (value) => normalizeForMatch(value).split(' ').filter(Boolean);

const addCandidate = (candidates, src) => {
  if (src && !candidates.includes(src)) candidates.push(src);
};

export const toImageSrc = (imagePath) => {
  if (!imagePath) return fallbackImage;
  const value = String(imagePath).trim();
  if (!value) return fallbackImage;
  if (
    value.startsWith('http://') ||
    value.startsWith('https://') ||
    value.startsWith('data:') ||
    value.startsWith('blob:')
  ) return value;

  if (isPublicImagePath(value)) return encodeURI(value);
  if (value.startsWith('images/') || value === 'default.png') return encodeURI(`/${value}`);
  if (/^[^/\\]+\.(jpe?g|png|webp|svg)$/i.test(value)) return toPublicImageSrc(value);

  const normalized = value.replace(/\\/g, '/');
  const uploadIdx = normalized.toLowerCase().lastIndexOf('/uploads/');
  const publicPath = uploadIdx >= 0 ? normalized.slice(uploadIdx) : normalized;

  console.debug('🔗 [toImageSrc] Path:', `"${imagePath}"`, '→', `${API_ORIGIN}${publicPath.startsWith('/') ? publicPath : `/${publicPath}`}`);
  return `${API_ORIGIN}${publicPath.startsWith('/') ? publicPath : `/${publicPath}`}`;
};

// export const getImageCandidates = (images) => {
//   const values = Array.isArray(images) ? images : [images];
//   const candidates = [];

//   values.forEach((value) => {
//     const raw = String(value || '').trim();
//     if (!raw) return;
//     const src = toImageSrc(raw);
//     if (src && src !== fallbackImage && !candidates.includes(src)) candidates.push(src);
//   });

//   candidates.push(fallbackImage);
//   return candidates;
// };
export const getImageCandidates = (images) => {
  const values = Array.isArray(images) ? images : [images];
  const candidates = [];

  values.forEach((value) => {
    const imagePath = getImagePath(value);
    const raw = String(imagePath || '').trim();
    if (!raw) return;

    const src = toImageSrc(raw);

    if (src && !candidates.includes(src)) {
      candidates.push(src);
    }
  });

  if (candidates.length === 0) {
    candidates.push(fallbackImage);
  }

  return candidates;
};

const getTitleImageCandidates = (title) => {
  const titleText = String(title || '').trim();
  if (!titleText) return [];

  const candidates = [];
  const normalizedTitle = normalizeForMatch(titleText);
  const titleTokens = getTokens(titleText);

  publicImageFiles.forEach((fileName) => {
    if (normalizeForMatch(fileName) === normalizedTitle) {
      addCandidate(candidates, toPublicImageSrc(fileName));
    }
  });

  publicImageFiles.forEach((fileName) => {
    const fileTokens = getTokens(fileName);
    const hasUsefulMatch =
      fileTokens.length > 0 &&
      fileTokens.every((token) => titleTokens.includes(token));

    if (hasUsefulMatch) addCandidate(candidates, toPublicImageSrc(fileName));
  });

  titleImageMap.forEach(({ keywords, file }) => {
    const hasKeyword = keywords.some((keyword) => normalizedTitle.includes(keyword));
    if (hasKeyword) addCandidate(candidates, toPublicImageSrc(file));
  });

  return candidates;
};

export const getAuctionImageCandidates = (auction) => {
  const candidates = [];
  const title = String(auction?.title || '').trim();
  const directImage = String(getImagePath(auction?.image)).trim();
  const imageList = Array.isArray(auction?.images) ? auction.images : [auction?.images];

  if (directImage) addCandidate(candidates, toImageSrc(directImage));

  imageList.forEach((image) => {
    const imagePath = String(getImagePath(image)).trim();
    if (imagePath) addCandidate(candidates, toImageSrc(imagePath));
  });

  getTitleImageCandidates(title).forEach((src) => addCandidate(candidates, src));
  addCandidate(candidates, fallbackImage);

  console.log('[Auction Image] Candidates:', { title, candidates });
  return candidates;
};

export const getAuctionImage = (auction) => {
  const [src = fallbackImage] = getAuctionImageCandidates(auction);
  console.log('[Auction Image] Final image path:', src);
  return src;
};

export const handleFallbackImage = (event) => {
  event.currentTarget.onerror = null;
  event.currentTarget.src = fallbackImage;
};

export const getPrimaryImageSrc = (images) => {
  const candidates = getImageCandidates(images);
  const primarySrc = candidates[0];
  console.log('🖼️ [getPrimaryImageSrc] From', images ? `${images.length} images` : 'no images', '→', primarySrc);
  return primarySrc;
};

export const handleImageError = (event, images) => {
  const candidates = getImageCandidates(images);
  const currentIndex = Number(event.currentTarget.dataset.imageIndex || 0);
  const nextIndex = currentIndex + 1;

  console.warn('[Image Fallback] Image failed, trying next candidate:', event.currentTarget.src, images);

  if (nextIndex < candidates.length) {
    event.currentTarget.dataset.imageIndex = String(nextIndex);
    event.currentTarget.src = candidates[nextIndex];
    return;
  }

  event.currentTarget.onerror = null;
  event.currentTarget.src = fallbackImage;
  console.info('[Image Fallback] Using default image for:', images);
};
