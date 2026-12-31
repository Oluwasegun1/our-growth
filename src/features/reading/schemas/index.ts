import { z } from "zod";
import {
  optionalDate,
  refineParticipantsVisibility,
  requiredDate,
  uuidList,
  visibilitySchema,
} from "@/features/quick-actions/schemas/shared";

export const readingNoteSchema = z
  .object({
    kind: z.enum([
      "book_note",
      "highlight",
      "discussion_topic",
      "conversation_note",
      "question",
    ]),
    bookTitle: z.string().trim().max(200),
    author: z.string().trim().max(200),
    chapterRef: z.string().trim().max(100),
    title: z.string().trim().max(200),
    content: z.string().trim().max(20000),
    whyItMatters: z.string().trim().max(2000),
    questions: z.array(z.string().max(300)),
    discussionDate: optionalDate,
    participantIds: uuidList,
    noteDate: requiredDate("Choose a date."),
    visibility: visibilitySchema,
  })
  .superRefine((v, ctx) => {
    refineParticipantsVisibility(v, ctx);
    if (v.kind === "discussion_topic") {
      if (!v.title.trim()) {
        ctx.addIssue({
          code: "custom",
          path: ["title"],
          message: "Give this discussion topic a title.",
        });
      }
      return;
    }
    if (v.kind === "book_note" || v.kind === "highlight") {
      if (!v.bookTitle.trim()) {
        ctx.addIssue({
          code: "custom",
          path: ["bookTitle"],
          message: "Enter the book title.",
        });
      }
    }
    if (!v.content.trim()) {
      ctx.addIssue({
        code: "custom",
        path: ["content"],
        message: "Add a short note, highlight, or question.",
      });
    }
  });

export type ReadingNoteValues = z.input<typeof readingNoteSchema>;
