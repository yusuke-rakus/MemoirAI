import {
  diaryTitleInstruction,
  diaryTitleModel,
  diaryTitleSchema,
} from "@/firebase/models/createDiarySchema";
import { metadataSchema } from "@/lib/diaryMetadata";
export { mergeDiaryTags } from "@/lib/diaryMetadata";
import type { ActiveUserMemoryContext } from "@/types/memory";

import { generateDiaryText } from "./diaryTextClient";

export class DiaryMetadataClient {
  static async generate(
    content: string,
    selectedTags: string[],
    memoryContext: ActiveUserMemoryContext | null,
  ) {
    return generateDiaryText({
      name: "diary_metadata",
      instruction: diaryTitleInstruction,
      schema: diaryTitleSchema,
      input: { diaryContent: content, selectedTags, memoryContext },
      parse: metadataSchema.parse,
      generateWithFirebase: async (prompt) => {
        const result = await diaryTitleModel.generateContent(prompt);
        return result.response.text();
      },
    });
  }
}
