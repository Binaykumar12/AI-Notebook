import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { AppLayout } from "@/components/AppLayout";
import { getAllNotes, getRevisionDueNotes, getGroupedNotes } from "@/lib/storage";
import { Note, SubjectGroup } from "@/types/notes";
import { NoteCard } from "@/components/NoteCard";
import { RemindersPanel } from "@/components/RemindersPanel";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Camera, BookOpen, Brain, Calendar, ArrowRight } from "lucide-react";
import { useRevisionReminders } from "@/hooks/use-revision-reminders";

export default function Dashboard() {
  const navigate = useNavigate();
  const [notes, setNotes] = useState<Note[]>([]);
  const [dueNotes, setDueNotes] = useState<Note[]>([]);
  const [groups, setGroups] = useState<SubjectGroup[]>([]);
  const { requestPermission, notificationSupported } = useRevisionReminders();

  const refresh = useCallback(() => {
    setNotes(getAllNotes());
    setDueNotes(getRevisionDueNotes());
    setGroups(getGroupedNotes());
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const recentNotes = notes.slice(0, 4);

  return (
    <AppLayout>
      <div className="space-y-8">
        {/* Hero */}
        <div className="text-center py-8">
          <h1 className="font-display text-4xl font-bold text-foreground sm:text-5xl">
            Smart Classroom<br />
            <span className="text-primary">AI Notebook</span>
          </h1>
          <p className="mt-3 text-lg text-muted-foreground max-w-xl mx-auto">
            Capture classroom boards, extract structured notes with AI, and study smarter with quizzes and revision reminders.
          </p>
          <Button onClick={() => navigate("/capture")} size="lg" className="mt-6 gap-2">
            <Camera className="h-5 w-5" />
            Capture Notes
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { icon: BookOpen, label: "Total Notes", value: notes.length, color: "text-primary" },
            { icon: Brain, label: "Subjects", value: groups.length, color: "text-primary" },
            { icon: Calendar, label: "Due for Review", value: dueNotes.length, color: "text-accent" },
            { icon: Brain, label: "Quizzes Available", value: notes.filter((n) => n.quizQuestions?.length).length, color: "text-primary" },
          ].map((stat) => (
            <Card key={stat.label} className="glass-card">
              <CardContent className="p-4 text-center">
                <stat.icon className={`mx-auto h-6 w-6 ${stat.color} mb-2`} />
                <p className="text-2xl font-bold font-display text-foreground">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Reminders Panel */}
        <RemindersPanel
          dueNotes={dueNotes}
          notificationSupported={notificationSupported}
          onRequestPermission={requestPermission}
          onRefresh={refresh}
        />

        {/* Recent Notes */}
        {recentNotes.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-xl font-bold text-foreground">Recent Notes</h2>
              <Button variant="ghost" onClick={() => navigate("/notes")} className="gap-1 text-sm">
                View All <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {recentNotes.map((note) => (
                <NoteCard key={note.id} note={note} />
              ))}
            </div>
          </div>
        )}

        {notes.length === 0 && (
          <Card className="glass-card">
            <CardContent className="py-12 text-center">
              <Camera className="mx-auto h-12 w-12 text-muted-foreground/50 mb-4" />
              <h3 className="font-display text-lg font-semibold text-foreground">Get Started</h3>
              <p className="text-sm text-muted-foreground mt-1 mb-4">
                Capture your first classroom board to begin organizing your study material
              </p>
              <Button onClick={() => navigate("/capture")} className="gap-2">
                <Camera className="h-4 w-4" />
                Capture First Note
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </AppLayout>
  );
}
