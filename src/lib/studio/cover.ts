// Draw only decoded raster pixels so metadata and original file names stay local.
export async function prepareCover(file: File): Promise<string> {
  if (!file.size || file.size > 10 * 1024 * 1024)
    throw Error("Choose a non-empty image up to 10 MB.");
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const signature = String.fromCharCode(...bytes);
  const jpeg = signature.startsWith("\xff\xd8\xff");
  const png = signature.startsWith("\x89PNG\r\n\x1a\n");
  const webp = signature.startsWith("RIFF") && signature.endsWith("WEBP");
  if (!(jpeg || png || webp)) throw Error("Choose a JPG, PNG or WebP image.");
  const image = await createImageBitmap(file).catch(() => null);
  if (!image) throw Error("This image could not be opened. Try another file.");
  try {
    const canvas = document.createElement("canvas");
    const scale = Math.min(1, 1792 / image.width, 1792 / image.height);
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw Error("Your browser cannot prepare this image.");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    const result = canvas.toDataURL("image/jpeg", 0.85);
    if (!result.startsWith("data:image/jpeg;base64,")) throw Error("Choose a smaller image.");
    return result;
  } finally {
    image.close();
  }
}
