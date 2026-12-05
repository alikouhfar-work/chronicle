/**
 * Helpers for the details share control: telling a user-cancelled share from a real
 * failure, attaching the poster to the native sheet, and the clipboard fallback.
 * They live here so the component file holds only the component (Article VI.1).
 */
export const isDismissal = (error: unknown): boolean =>
  typeof error === 'object' &&
  error !== null &&
  (error as { name?: unknown }).name === 'AbortError';

export const fetchPosterFile = async (posterUrl: string | null): Promise<File[] | undefined> => {
  if (!posterUrl) return undefined;
  try {
    const response = await fetch(posterUrl);
    if (!response.ok) return undefined;
    const blob = await response.blob();
    if (!blob.size) return undefined;
    return [new File([blob], 'poster.jpg', { type: blob.type || 'image/jpeg' })];
  } catch {
    return undefined;
  }
};

export const copyMessage = async (message: string): Promise<boolean> => {
  try {
    await navigator.clipboard.writeText(message);
    return true;
  } catch {
    return false;
  }
};
