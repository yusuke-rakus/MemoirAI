import { z } from "zod";

import {
  memoryExtractionInstruction,
  memoryExtractionModel,
  memoryExtractionSchema,
} from "@/firebase/models/memoryExtractionSchema";
import {
  type ActiveUserMemoryContext,
  type ExtractedUserMemory,
  userMemoryProfileKeys,
} from "@/types/memory";

import { generateDiaryText } from "./diaryTextClient";

const memoryFactSchema = z.object({
  value: z.string(),
  confidence: z.number().finite(),
});

const extractedMemorySchema = z.object({
  profileFacts: z
    .array(memoryFactSchema.extend({ key: z.enum(userMemoryProfileKeys) }))
    .optional(),
  preferences: z.array(memoryFactSchema).optional(),
  people: z
    .array(
      z.object({
        name: z.string(),
        aliases: z.array(z.string()).optional(),
        relationshipToUser: memoryFactSchema.optional(),
        attributes: z.array(memoryFactSchema).optional(),
        relationshipNotes: z.array(memoryFactSchema).optional(),
      }),
    )
    .optional(),
});

export class DiaryMemoryClient {
  static async extract(
    content: string,
    memoryContext: ActiveUserMemoryContext | null,
  ): Promise<ExtractedUserMemory> {
    return generateDiaryText({
      name: "diary_memory",
      instruction: memoryExtractionInstruction,
      schema: memoryExtractionSchema,
      input: { diaryContent: content, memoryContext },
      parse: extractedMemorySchema.parse,
      generateWithFirebase: async (prompt) => {
        const result = await memoryExtractionModel.generateContent(prompt);
        return result.response.text();
      },
    });
  }
}
