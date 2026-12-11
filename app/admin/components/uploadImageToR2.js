import imageCompression from "browser-image-compression";

export async function uploadImageFileToR2(
  file,
  { folder = "uploads", maxSizeMB = 0.8, maxWidthOrHeight = 1200 } = {}
) {
  if (!file) throw new Error("No image selected.");
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    throw new Error("Choose a JPG, PNG or WebP image.");
  }
  if (file.size > 10 * 1024 * 1024) {
    throw new Error("Choose an image smaller than 10 MB.");
  }

  let processedFile = file;
  try {
    processedFile = await imageCompression(file, {
      maxSizeMB,
      maxWidthOrHeight,
      useWebWorker: true,
    });
  } catch (err) {
    console.warn("Client compression skipped, uploading original:", err);
  }

  const dataUrl = await imageCompression.getDataUrlFromFile(processedFile);

  const response = await fetch("/api/upload", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      dataUrl,
      filename: file.name || `${folder}_image.jpg`,
      folder,
    }),
  });

  const rawText = await response.text();
  let data = null;
  try {
    data = JSON.parse(rawText);
  } catch {
    if (response.status === 413) {
      throw new Error(`"${file.name || "Image"}" is too large for the server (413).`);
    }
    throw new Error(`Image upload failed (status ${response.status}).`);
  }

  if (!response.ok || !data?.url || data.url.startsWith("data:")) {
    throw new Error(data?.error || "Failed to upload image to Cloudflare R2.");
  }

  return data.url;
}
