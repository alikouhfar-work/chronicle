export type SharePayload = {
  title: string;
  text: string;
  url: string;
  posterUrl: string | null;
};

export type BuildShareMessageInput = {
  media: import('@/features/library/types/trackedMedia').TrackedMedia;
  mediaType: import('@/shared/types/media').MediaType;
  credits: import('@/features/discovery/credit').Credits | null;
  origin: string;
};
