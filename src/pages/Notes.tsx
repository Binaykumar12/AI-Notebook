import { useState, useEffect } from "react";
import { AppLayout } from "@/components/AppLayout";
import { NoteCard } from "@/components/NoteCard";
import { getAllNotes, getGroupedNotes } from "@/lib/storage";
import { Note, SubjectGroup } from "@/types/notes";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, BookOpen, FolderOpen } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function NotesPage() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [groups, setGroups] = useState<SubjectGroup[]>([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    setNotes(getAllNotes());
    setGroups(getGroupedNotes());
  }, []);

  const filtered = search
    ? notes.filter(
        (n) =>
          n.title.toLowerCase().includes(search.toLowerCase()) ||
          n.subject.toLowerCase().includes(search.toLowerCase()) ||
          n.topic.toLowerCase().includes(search.toLowerCase()) ||
          n.content.toLowerCase().includes(search.toLowerCase())
      )
    : notes;

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-3xl font-bold text-foreground">My Notes</h1>
            <p className="mt-1 text-muted-foreground">{notes.length} notes captured</p>
          </div>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search notes, subjects, topics..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>

        {notes.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <BookOpen className="h-12 w-12 text-muted-foreground/50 mb-4" />
            <h3 className="font-display text-lg font-semibold text-foreground">No notes yet</h3>
            <p className="text-sm text-muted-foreground mt-1">Capture your first classroom board to get started</p>
          </div>
        ) : (
          <Tabs defaultValue="all">
            <TabsList>
              <TabsTrigger value="all" className="gap-1">
                <BookOpen className="h-3.5 w-3.5" /> All
              </TabsTrigger>
              <TabsTrigger value="subjects" className="gap-1">
                <FolderOpen className="h-3.5 w-3.5" /> By Subject
              </TabsTrigger>
            </TabsList>

            <TabsContent value="all" className="mt-4">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filtered.map((note) => (
                  <NoteCard key={note.id} note={note} />
                ))}
              </div>
            </TabsContent>

            <TabsContent value="subjects" className="mt-4 space-y-6">
              {groups.map((group) => (
                <div key={group.subject}>
                  <div className="mb-3 flex items-center gap-2">
                    <h2 className="font-display text-xl font-bold text-foreground">{group.subject}</h2>
                    <Badge variant="secondary">{group.noteCount}</Badge>
                  </div>
                  {group.topics.map((topic) => (
                    <div key={topic.topic} className="mb-4">
                      <h3 className="mb-2 text-sm font-medium text-muted-foreground">{topic.topic}</h3>
                      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {topic.notes.map((note) => (
                          <NoteCard key={note.id} note={note} />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </TabsContent>
          </Tabs>
        )}
      </div>
    </AppLayout>
  );
}
