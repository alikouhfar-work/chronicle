/**
 * Comment attachments' original implementation moved to `shared/lib/sniffImage`
 * when profile portraits needed the same magic-byte check. The module keeps its
 * old path so the comments barrel and its test do not move with the code.
 */
export { sniffImageType } from '@/shared/lib/sniffImage';
