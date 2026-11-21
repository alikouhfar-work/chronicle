export type ReviewEditFormProps = {
  value: string;
  onChange: (value: string) => void;
  mentionIds: Set<string>;
  onMentionIdsChange: (value: Set<string>) => void;
  saving: boolean;
  onCancel: () => void;
  onSave: () => void;
};
