const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export function validateImage(file: File) {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return "Upload a JPG, PNG, WebP, or GIF image.";
  }

  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return "Images must be 10 MB or smaller.";
  }

  return null;
}

export function getFileExtension(file: File) {
  const extension = file.name.split(".").pop()?.toLowerCase();
  return extension && extension.length <= 5 ? extension : "jpg";
}
