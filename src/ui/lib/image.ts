const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_INPUT_BYTES = 15 * 1024 * 1024;

export class ImageInputError extends Error {}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new ImageInputError('This image could not be read.'));
    };
    image.src = url;
  });
}

/**
 * Validates and downscales a photo in the browser before upload (max edge 1280px, JPEG),
 * which keeps requests small and strips EXIF metadata such as GPS tags from the original file.
 */
export async function prepareImage(file: File, maxEdge = 1280): Promise<string> {
  if (!ACCEPTED.includes(file.type)) {
    throw new ImageInputError('Please choose a JPG, PNG or WebP photo.');
  }
  if (file.size > MAX_INPUT_BYTES) {
    throw new ImageInputError('Photo is larger than 15 MB.');
  }
  const image = await loadImage(file);
  const scale = Math.min(1, maxEdge / Math.max(image.naturalWidth, image.naturalHeight));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  const context = canvas.getContext('2d');
  if (!context) {
    throw new ImageInputError('Your browser could not process this image.');
  }
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.82);
}
