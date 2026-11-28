export interface CompressedImageResult {
  filename: string;
  contentType: string;
  dataBase64: string;
}

const MAX_DIMENSION = 1920;

export async function prepareImageForUpload(file: File): Promise<CompressedImageResult> {
  const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
  if (!allowed.includes(file.type)) {
    throw new Error('Format file harus JPG, PNG, WebP, atau AVIF.');
  }

  // If <= 1.2 MB and already webp/jpeg, upload directly without re-encoding
  if (file.size <= 1.2 * 1024 * 1024 && (file.type === 'image/webp' || file.type === 'image/jpeg')) {
    const dataBase64 = await fileToBase64(file);
    return { filename: file.name, contentType: file.type, dataBase64 };
  }

  // Resize & compress via Canvas for fast page loads and staying well below Vercel's 4.5MB limit
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable');

    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();

    const targetType = 'image/webp';
    const dataUrl = canvas.toDataURL(targetType, 0.85);
    const baseName = file.name.replace(/\.[^.]+$/, '') || 'image';

    return {
      filename: `${baseName}.webp`,
      contentType: targetType,
      dataBase64: dataUrl,
    };
  } catch {
    if (file.size > 4 * 1024 * 1024) {
      throw new Error('Ukuran gambar melebihi batas 4 MB.');
    }
    const dataBase64 = await fileToBase64(file);
    return { filename: file.name, contentType: file.type, dataBase64 };
  }
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.readAsDataURL(file);
  });
}
