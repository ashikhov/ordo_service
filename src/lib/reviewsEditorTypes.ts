/** Типы редактора отзывов (без зависимостей от БД — безопасно для клиентского бандла). */

export type ReviewCardFields = {
  text: string;
  authorName: string;
  authorRole: string;
  avatarUrl: string;
};

export type ReviewsEditorState = {
  left: ReviewCardFields[];
  center: ReviewCardFields & { variant: "default" | "featured" };
  right: ReviewCardFields[];
};

export type ReviewPayloadRow = {
  columnPosition: string;
  variant: string;
  sortOrder: number;
  text: string;
  authorName: string;
  authorRole: string;
  avatarUrl: string;
};
