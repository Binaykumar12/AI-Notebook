import { useParams, useNavigate } from "react-router-dom";
import { AppLayout } from "@/components/AppLayout";
import { getNoteById, deleteNote } from "@/lib/storage";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Brain, Calendar, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function NoteDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const note = id ? getNoteById(id) : undefined;

  if (!note) {
    return (
      <AppLayout>
        <div className="text-center py-16">
          <h2 className="font-display text-xl font-bold text-foreground">Note not found</h2>
          <Button variant="outline" onClick={() => navigate("/notes")} className="mt-4">Back to Notes</Button>
        </div>
      </AppLayout>
    );
  }

  const handleDelete = () => {
    deleteNote(note.id);
    toast({ title: "Note deleted" });
    navigate("/notes");
  };

  const nextRevision = note.revisionDates?.find((d) => new Date(d) > new Date());

  return (
    <AppLayout>
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex items-center justify-between">
          <Button variant="ghost" onClick={() => navigate("/notes")} className="gap-2">
            <ArrowLeft className="h-4 w-4" /> Back
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => navigate(`/quiz/${note.id}`)} className="gap-2">
              <Brain className="h-4 w-4" /> Take Quiz
            </Button>
            <Button variant="outline" onClick={handleDelete} className="gap-2 text-destructive hover:text-destructive">
              <Trash2 className="h-4 w-4" /> Delete
            </Button>
          </div>
        </div>

        <div>
          <h1 className="font-display text-3xl font-bold text-foreground">{note.title}</h1>
          <div className="mt-2 flex flex-wrap gap-2">
            <Badge>{note.subject}</Badge>
            <Badge variant="secondary">{note.topic}</Badge>
            <Badge variant="outline" className="gap-1">
              <Calendar className="h-3 w-3" />
              {new Date(note.createdAt).toLocaleDateString()}
            </Badge>
          </div>
        </div>

        <Card className="glass-card">
          <CardContent className="p-6">
            <h3 className="font-display text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2">Summary</h3>
            <p className="text-foreground">{note.summary}</p>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-6">
            <h3 className="font-display text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">Structured Notes</h3>
            <div className="prose prose-sm max-w-none text-foreground whitespace-pre-wrap">{note.content}</div>
          </CardContent>
        </Card>

        {nextRevision && (
          <Card className="glass-card border-accent/30">
            <CardContent className="p-6 flex items-center gap-3">
              <Calendar className="h-5 w-5 text-accent" />
              <div>
                <p className="text-sm font-medium text-foreground">Next Revision</p>
                <p className="text-sm text-muted-foreground">{new Date(nextRevision).toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</p>
              </div>
            </CardContent>
          </Card>
        )}

        {note.imageUrl && (
          <Card className="glass-card overflow-hidden">
            <CardContent className="p-0">
              <img src={note.imageUrl} alt="Original capture" className="w-full" />
            </CardContent>
          </Card>
        )}
      </div>
    </AppLayout>
  );
}
