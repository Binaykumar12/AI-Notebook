import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { AppLayout } from "@/components/AppLayout";
import { QuizPlayer } from "@/components/QuizPlayer";
import { getNoteById, getAllNotes } from "@/lib/storage";
import { generateQuiz } from "@/lib/ai-client";
import { Note, QuizQuestion } from "@/types/notes";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Brain, Loader2, RefreshCw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function QuizPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [note, setNote] = useState<Note | null>(null);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [allNotes, setAllNotes] = useState<Note[]>([]);

  useEffect(() => {
    if (id) {
      const n = getNoteById(id);
      if (n) {
        setNote(n);
        setQuestions(n.quizQuestions || []);
      }
    } else {
      setAllNotes(getAllNotes().filter((n) => n.quizQuestions && n.quizQuestions.length > 0));
    }
  }, [id]);

  const handleRegenerate = async () => {
    if (!note) return;
    setIsGenerating(true);
    try {
      const newQs = await generateQuiz(note.content, note.subject, note.topic);
      setQuestions(newQs);
      toast({ title: "New quiz generated!" });
    } catch (e: any) {
      toast({ title: "Generation Failed", description: e.message, variant: "destructive" });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <AppLayout>
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="flex items-center justify-between">
          <Button variant="ghost" onClick={() => navigate(id ? `/notes/${id}` : "/notes")} className="gap-2">
            <ArrowLeft className="h-4 w-4" /> Back
          </Button>
          {note && (
            <Button variant="outline" onClick={handleRegenerate} disabled={isGenerating} className="gap-2">
              {isGenerating ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
              New Questions
            </Button>
          )}
        </div>

        {note ? (
          <>
            <div>
              <h1 className="font-display text-2xl font-bold text-foreground">Quiz: {note.title}</h1>
              <div className="mt-2 flex gap-2">
                <Badge>{note.subject}</Badge>
                <Badge variant="secondary">{note.topic}</Badge>
              </div>
            </div>

            {questions.length > 0 ? (
              <QuizPlayer
                key={JSON.stringify(questions)}
                questions={questions}
                onComplete={(score, total) => {
                  toast({
                    title: `Quiz Complete: ${score}/${total}`,
                    description: score / total >= 0.7 ? "Great job!" : "Keep reviewing!",
                  });
                }}
              />
            ) : (
              <Card className="glass-card text-center">
                <CardContent className="py-12">
                  <Brain className="mx-auto h-12 w-12 text-muted-foreground/50 mb-4" />
                  <p className="text-muted-foreground">No quiz questions available</p>
                  <Button onClick={handleRegenerate} disabled={isGenerating} className="mt-4 gap-2">
                    {isGenerating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Brain className="h-4 w-4" />}
                    Generate Quiz
                  </Button>
                </CardContent>
              </Card>
            )}
          </>
        ) : (
          <>
            <div>
              <h1 className="font-display text-3xl font-bold text-foreground">Quizzes</h1>
              <p className="mt-1 text-muted-foreground">Test your knowledge from captured notes</p>
            </div>
            {allNotes.length === 0 ? (
              <Card className="glass-card text-center">
                <CardContent className="py-12">
                  <Brain className="mx-auto h-12 w-12 text-muted-foreground/50 mb-4" />
                  <p className="text-muted-foreground">Capture some notes first to generate quizzes</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {allNotes.map((n) => (
                  <Card
                    key={n.id}
                    className="glass-card cursor-pointer transition-all hover:shadow-md hover:-translate-y-0.5"
                    onClick={() => navigate(`/quiz/${n.id}`)}
                  >
                    <CardHeader className="pb-2">
                      <CardTitle className="font-display text-base">{n.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex gap-2">
                        <Badge>{n.subject}</Badge>
                        <Badge variant="secondary">{n.quizQuestions?.length} questions</Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </AppLayout>
  );
}
