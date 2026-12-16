/**
 * Longest side of a stored company logo. PDFs draw it at 22–36 mm, about 260–425 px at
 * print resolution. A larger logo makes the PDF edge functions exceed their CPU limit.
 */
export const LOGO_MAX_DIMENSION = 512;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not read image"));
    img.src = src;
  });
}

function hasTransparency(ctx: CanvasRenderingContext2D, width: number, height: number): boolean {
  const { data } = ctx.getImageData(0, 0, width, height);
  for (let i = 3; i < data.length; i += 4) {
    if (data[i] < 255) return true;
  }
  return false;
}

/**
 * Returns the logo scaled to fit `LOGO_MAX_DIMENSION`, as PNG when it has transparency and
 * JPEG otherwise. Returns null when it already fits and is PNG or JPEG, so callers can skip
 * the save. Throws when the browser cannot decode the image.
 */
export async function shrinkLogoDataUrl(dataUrl: string): Promise<string | null> {
  if (!dataUrl.startsWith("data:image/")) return null;

  const img = await loadImage(dataUrl);
  const srcWidth = img.naturalWidth;
  const srcHeight = img.naturalHeight;
  if (!srcWidth || !srcHeight) return null;

  const isPdfFormat = /^data:image\/(png|jpe?g);/i.test(dataUrl);
  const longest = Math.max(srcWidth, srcHeight);
  if (longest <= LOGO_MAX_DIMENSION && isPdfFormat) return null;

  const scale = Math.min(1, LOGO_MAX_DIMENSION / longest);
  const width = Math.max(1, Math.round(srcWidth * scale));
  const height = Math.max(1, Math.round(srcHeight * scale));

  // Halving in steps keeps a large photo sharp; one big drawImage jump aliases in Safari.
  let source: CanvasImageSource = img;
  let curWidth = srcWidth;
  let curHeight = srcHeight;
  while (curWidth / 2 >= width && curHeight / 2 >= height) {
    const step = document.createElement("canvas");
    step.width = Math.round(curWidth / 2);
    step.height = Math.round(curHeight / 2);
    const stepCtx = step.getContext("2d");
    if (!stepCtx) break;
    stepCtx.imageSmoothingQuality = "high";
    stepCtx.drawImage(source, 0, 0, step.width, step.height);
    source = step;
    curWidth = step.width;
    curHeight = step.height;
  }

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not read image");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(source, 0, 0, width, height);

  return hasTransparency(ctx, width, height)
    ? canvas.toDataURL("image/png")
    : canvas.toDataURL("image/jpeg", 0.9);
}
