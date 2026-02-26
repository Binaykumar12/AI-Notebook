import { Note } from "@/types/notes";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Calendar, Brain } from "lucide-react";
import { Link } from "react-router-dom";

interface NoteCardProps {
  note: Note;
}

export function NoteCard({ note }: NoteCardProps) {
  const date = new Date(note.createdAt);
  const revisionDue = note.revisionDates?.some((d) => new Date(d) <= new Date());

  return (
    <Link to={`/notes/${note.id}`}>
      <Card className="group glass-card transition-all hover:shadow-md hover:-translate-y-0.5">
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between gap-2">
            <CardTitle className="font-display text-base font-semibold leading-tight text-foreground group-hover:text-primary transition-colors">
              {note.title}
            </CardTitle>
            {revisionDue && (
              <Badge variant="outline" className="shrink-0 border-accent bg-accent/10 text-accent-foreground">
                <Brain className="mr-1 h-3 w-3" />
                Review
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="line-clamp-2 text-sm text-muted-foreground">{note.summary}</p>
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <Badge variant="secondary" className="text-xs">{note.subject}</Badge>
            <span className="flex items-center gap-1">
              <BookOpen className="h-3 w-3" />
              {note.topic}
            </span>
            <span className="flex items-center gap-1 ml-auto">
              <Calendar className="h-3 w-3" />
              {date.toLocaleDateString()}
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
