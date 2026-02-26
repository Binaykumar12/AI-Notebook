import { supabase } from "@/integrations/supabase/client";
import { ProcessedImage, QuizQuestion } from "@/types/notes";

export async function processImage(base64Image: string): Promise<ProcessedImage> {
  const { data, error } = await supabase.functions.invoke("process-image", {
    body: { image: base64Image },
  });

  if (error) throw new Error(error.message || "Failed to process image");
  return data as ProcessedImage;
}

export async function generateQuiz(content: string, subject: string, topic: string): Promise<QuizQuestion[]> {
  const { data, error } = await supabase.functions.invoke("generate-quiz", {
    body: { content, subject, topic },
  });

  if (error) throw new Error(error.message || "Failed to generate quiz");
  return data.questions as QuizQuestion[];
}
