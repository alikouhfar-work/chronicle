export const documentVisible = (): boolean =>
  typeof document === 'undefined' || document.visibilityState !== 'hidden';
