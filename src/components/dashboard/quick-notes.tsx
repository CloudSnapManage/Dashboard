'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import useLocalStorage from '@/hooks/use-local-storage';
import { StickyNote, Save } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";

export function QuickNotes() {
  const [notes, setNotes] = useLocalStorage<string>('quick-notes', '');
  const [currentNotes, setCurrentNotes] = useState(notes);
  const { toast } = useToast();


  const handleSave = () => {
    setNotes(currentNotes);
    toast({
        title: "Notes Saved",
        description: "Your notes have been saved successfully.",
    });
  };

  return (
    <Card className="h-full flex flex-col select-text">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">Quick Notes</CardTitle>
        <StickyNote className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent className="flex-grow p-4">
        <Textarea
          placeholder="Jot down your thoughts..."
          value={currentNotes}
          onChange={(e) => setCurrentNotes(e.target.value)}
          className="h-full w-full resize-none text-base"
        />
      </CardContent>
       <CardFooter>
        <Button onClick={handleSave} className="w-full">
            <Save className="mr-2 h-4 w-4" /> Save Notes
        </Button>
      </CardFooter>
    </Card>
  );
}
