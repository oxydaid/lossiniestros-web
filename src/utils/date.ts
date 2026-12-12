/** 'YYYY-MM-DD' to "5 Desember 2026"; '' stays ''. */
export function formatDate(value: string): string {
  if (!value) return '';
  return new Date(`${value}T00:00:00`).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}
