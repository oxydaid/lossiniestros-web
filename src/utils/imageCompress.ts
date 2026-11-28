export interface CompressedImageResult {
  filename: string;
  contentType: string;
  dataBase64: string;
  originalBytes: number;
  compressedBytes: number;
}

const MAX_DIMENSION = 1920;
const TARGET_MAX_BYTES = 500 * 1024; // 500 KB

function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) reject(new Error('Gagal mengompresi gambar.'));
        else resolve(blob);
      },
      type,
      quality
    );
  });
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(new Error('Gagal membaca hasil kompresi gambar.'));
    reader.readAsDataURL(blob);
  });
}

async function encodeWebp(
  bitmap: ImageBitmap,
  width: number,
  height: number,
  quality: number
): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D tidak tersedia.');

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(bitmap, 0, 0, width, height);

  return canvasToBlob(canvas, 'image/webp', quality);
}

export async function prepareImageForUpload(file: File): Promise<CompressedImageResult> {
  const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
  if (!allowed.includes(file.type)) {
    throw new Error('Format file harus JPG, PNG, WebP, atau AVIF.');
  }

  const baseName = file.name.replace(/\.[^.]+$/, '') || 'image';

  // Skip re-encoding if already WebP and already <= 500 KB
  if (file.type === 'image/webp' && file.size <= TARGET_MAX_BYTES) {
    const dataBase64 = await blobToDataUrl(file);
    return {
      filename: `${baseName}.webp`,
      contentType: 'image/webp',
      dataBase64,
      originalBytes: file.size,
      compressedBytes: file.size,
    };
  }

  const bitmap = await createImageBitmap(file);
  try {
    let scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height));
    let bestBlob: Blob | null = null;

    const scaleSteps = [1, 0.78, 0.6, 0.45];
    const qualitySteps = [0.85, 0.72, 0.58, 0.44];

    for (const stepScale of scaleSteps) {
      const effectiveScale = scale * stepScale;
      const width = Math.max(Math.min(320, bitmap.width), Math.round(bitmap.width * effectiveScale));
      const height = Math.max(Math.min(320, bitmap.height), Math.round(bitmap.height * effectiveScale));

      for (const quality of qualitySteps) {
        const blob = await encodeWebp(bitmap, width, height, quality);
        if (!bestBlob || blob.size < bestBlob.size) {
          bestBlob = blob;
        }
        if (blob.size <= TARGET_MAX_BYTES) {
          const dataBase64 = await blobToDataUrl(blob);
          return {
            filename: `${baseName}.webp`,
            contentType: blob.type || 'image/webp',
            dataBase64,
            originalBytes: file.size,
            compressedBytes: blob.size,
          };
        }
      }
    }

    if (bestBlob && bestBlob.size <= 4 * 1024 * 1024) {
      const dataBase64 = await blobToDataUrl(bestBlob);
      return {
        filename: `${baseName}.webp`,
        contentType: bestBlob.type || 'image/webp',
        dataBase64,
        originalBytes: file.size,
        compressedBytes: bestBlob.size,
      };
    }

    throw new Error('Gambar terlalu besar untuk dikompres di bawah batas upload.');
  } finally {
    bitmap.close();
  }
}
