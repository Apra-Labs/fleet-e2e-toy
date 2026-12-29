export function capitalizeWords(text: string): string {
  const trimmed = text.trim();
  if (trimmed === '') {
    return '';
  }
  return trimmed
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}
