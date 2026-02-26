import { useState } from "react";
import { QuizQuestion } from "@/types/notes";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, XCircle, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface QuizPlayerProps {
  questions: QuizQuestion[];
  onComplete: (score: number, total: number) => void;
}

export function QuizPlayer({ questions, onComplete }: QuizPlayerProps) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const q = questions[currentIdx];

  const handleSelect = (idx: number) => {
    if (answered) return;
    setSelected(idx);
    setAnswered(true);
    if (idx === q.correctAnswer) setScore((s) => s + 1);
  };

  const next = () => {
    if (currentIdx + 1 >= questions.length) {
      const finalScore = score;
      setFinished(true);
      onComplete(finalScore, questions.length);
    } else {
      setCurrentIdx((i) => i + 1);
      setSelected(null);
      setAnswered(false);
    }
  };

  if (finished) {
    const pct = Math.round((score / questions.length) * 100);
    return (
      <Card className="glass-card text-center">
        <CardContent className="p-8 space-y-4">
          <div className={cn("text-5xl font-display font-bold", pct >= 70 ? "text-success" : pct >= 40 ? "text-accent" : "text-destructive")}>
            {pct}%
          </div>
          <p className="text-lg font-medium text-foreground">
            You scored {score} out of {questions.length}
          </p>
          <p className="text-sm text-muted-foreground">
            {pct >= 70 ? "Excellent work! You've mastered this material." : pct >= 40 ? "Good effort. Review the missed topics." : "Keep studying. Revision will help!"}
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="glass-card">
      <CardHeader>
        <div className="flex items-center justify-between">
          <Badge variant="secondary">
            Question {currentIdx + 1} of {questions.length}
          </Badge>
          <Badge variant="outline">Score: {score}</Badge>
        </div>
        <CardTitle className="font-display text-lg mt-3">{q.question}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {q.options.map((opt, idx) => {
          let variant = "outline" as const;
          let extraClass = "hover:bg-secondary cursor-pointer";
          if (answered) {
            if (idx === q.correctAnswer) {
              extraClass = "border-success bg-success/10 text-foreground";
            } else if (idx === selected) {
              extraClass = "border-destructive bg-destructive/10 text-foreground";
            } else {
              extraClass = "opacity-50";
            }
          }
          return (
            <button
              key={idx}
              onClick={() => handleSelect(idx)}
              disabled={answered}
              className={cn(
                "w-full flex items-center gap-3 rounded-lg border p-4 text-left text-sm transition-all",
                extraClass
              )}
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-semibold">
                {String.fromCharCode(65 + idx)}
              </span>
              <span className="flex-1">{opt}</span>
              {answered && idx === q.correctAnswer && <CheckCircle2 className="h-5 w-5 text-success shrink-0" />}
              {answered && idx === selected && idx !== q.correctAnswer && <XCircle className="h-5 w-5 text-destructive shrink-0" />}
            </button>
          );
        })}

        {answered && q.explanation && (
          <div className="mt-4 rounded-lg bg-muted p-4 text-sm text-muted-foreground animate-fade-in">
            <strong className="text-foreground">Explanation:</strong> {q.explanation}
          </div>
        )}

        {answered && (
          <Button onClick={next} className="mt-4 w-full gap-2">
            {currentIdx + 1 >= questions.length ? "See Results" : "Next Question"}
            <ArrowRight className="h-4 w-4" />
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
