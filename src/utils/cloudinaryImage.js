// Serve Cloudinary images resized and in a modern format instead of the original upload.
const UPLOAD_SEGMENT = "/image/upload/";
const WIDTHS = [640, 960, 1280, 1920];

const isCloudinaryImage = (url) =>
  typeof url === "string" && url.includes("res.cloudinary.com") && url.includes(UPLOAD_SEGMENT);

export const optimizedImage = (url, width = 1920) =>
  isCloudinaryImage(url)
    ? url.replace(UPLOAD_SEGMENT, `${UPLOAD_SEGMENT}f_auto,q_auto,c_limit,w_${width}/`)
    : url;

export const imageSrcSet = (url) =>
  isCloudinaryImage(url) ? WIDTHS.map((w) => `${optimizedImage(url, w)} ${w}w`).join(", ") : undefined;
