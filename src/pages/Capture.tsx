import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AppLayout } from "@/components/AppLayout";
import { ImageCapture } from "@/components/ImageCapture";
import { processImage } from "@/lib/ai-client";
import { saveNote, generateId } from "@/lib/storage";
import { Note } from "@/types/notes";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, BookOpen, Brain, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function CapturePage() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [processedNote, setProcessedNote] = useState<Note | null>(null);
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleImageCaptured = async (base64Image: string) => {
    setIsProcessing(true);
    try {
      const result = await processImage(base64Image);
      const note: Note = {
        id: generateId(),
        title: result.title,
        content: result.structuredContent,
        rawText: result.rawText,
        summary: result.summary,
        subject: result.subject,
        topic: result.topic,
        imageUrl: base64Image,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        quizQuestions: result.quizQuestions,
        revisionDates: result.revisionSchedule,
      };
      saveNote(note);
      setProcessedNote(note);
      toast({ title: "Notes extracted!", description: `"${note.title}" saved to ${note.subject} > ${note.topic}` });
    } catch (e: any) {
      toast({ title: "Processing Failed", description: e.message || "Could not process the image.", variant: "destructive" });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <AppLayout>
      <div className="mx-auto max-w-2xl space-y-6">
        <div>
          <h1 className="font-display text-3xl font-bold text-foreground">Capture Notes</h1>
          <p className="mt-1 text-muted-foreground">Take a photo of the classroom board or upload an image</p>
        </div>

        {!processedNote && <ImageCapture onImageCaptured={handleImageCaptured} isProcessing={isProcessing} />}

        {processedNote && (
          <div className="space-y-4 animate-fade-in">
            <Card className="glass-card border-success/30">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-success" />
                  <CardTitle className="font-display text-lg">Notes Extracted Successfully</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h3 className="font-display text-xl font-bold text-foreground">{processedNote.title}</h3>
                  <div className="mt-2 flex gap-2">
                    <Badge>{processedNote.subject}</Badge>
                    <Badge variant="secondary">{processedNote.topic}</Badge>
                  </div>
                </div>

                <div className="rounded-lg bg-muted p-4">
                  <h4 className="text-sm font-semibold text-foreground mb-1">Summary</h4>
                  <p className="text-sm text-muted-foreground">{processedNote.summary}</p>
                </div>

                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="rounded-lg bg-muted p-3">
                    <BookOpen className="mx-auto h-5 w-5 text-primary mb-1" />
                    <p className="text-xs text-muted-foreground">Structured Notes</p>
                  </div>
                  <div className="rounded-lg bg-muted p-3">
                    <Brain className="mx-auto h-5 w-5 text-primary mb-1" />
                    <p className="text-xs text-muted-foreground">{processedNote.quizQuestions?.length || 0} Quiz Qs</p>
                  </div>
                  <div className="rounded-lg bg-muted p-3">
                    <Calendar className="mx-auto h-5 w-5 text-primary mb-1" />
                    <p className="text-xs text-muted-foreground">{processedNote.revisionDates?.length || 0} Reminders</p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Button onClick={() => navigate(`/notes/${processedNote.id}`)} className="flex-1">
                    View Notes
                  </Button>
                  <Button variant="outline" onClick={() => navigate(`/quiz/${processedNote.id}`)} className="flex-1">
                    Take Quiz
                  </Button>
                  <Button variant="secondary" onClick={() => setProcessedNote(null)}>
                    Capture Another
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
