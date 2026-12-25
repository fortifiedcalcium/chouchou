import { SIZES, type Size } from "./photo-rules";

// Runs in the browser. Re-drawing the picture also drops its metadata, such as where it was taken.

const QUALITY = 78;

function shrink(image: ImageBitmap, longest: number) {
  const scale = Math.min(1, longest / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  context.imageSmoothingQuality = "high";
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return context.getImageData(0, 0, canvas.width, canvas.height);
}

export async function convertPhoto(file: File): Promise<Record<Size, Blob>> {
  let image: ImageBitmap;
  try {
    image = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    const heic = /hei[cf]/i.test(file.type) || /\.hei[cf]$/i.test(file.name);
    throw new Error(heic ? "This browser cannot open HEIC photos. Please save it as JPG or PNG first." : "This file could not be opened as a photo. Please use a JPG or PNG.");
  }
  try {
    const { default: encode } = await import("@jsquash/webp/encode");
    const out = {} as Record<Size, Blob>;
    for (const size of SIZES) out[size] = new Blob([await encode(shrink(image, size), { quality: QUALITY })], { type: "image/webp" });
    return out;
  } finally {
    image.close();
  }
}
