import type { ReviewPayloadRow, ReviewsEditorState } from "./reviewsEditorTypes";

/** Собирает тело POST /api/admin/reviews из состояния формы. */
export function reviewsEditorStateToPayload(s: ReviewsEditorState): ReviewPayloadRow[] {
  const out: ReviewPayloadRow[] = [];
  s.left.forEach((c, i) => {
    out.push({
      columnPosition: "left",
      variant: "default",
      sortOrder: i,
      text: c.text,
      authorName: c.authorName,
      authorRole: c.authorRole,
      avatarUrl: c.avatarUrl,
    });
  });
  out.push({
    columnPosition: "center",
    variant: s.center.variant,
    sortOrder: 0,
    text: s.center.text,
    authorName: s.center.authorName,
    authorRole: s.center.authorRole,
    avatarUrl: s.center.avatarUrl,
  });
  s.right.forEach((c, i) => {
    out.push({
      columnPosition: "right",
      variant: "default",
      sortOrder: i,
      text: c.text,
      authorName: c.authorName,
      authorRole: c.authorRole,
      avatarUrl: c.avatarUrl,
    });
  });
  return out;
}
