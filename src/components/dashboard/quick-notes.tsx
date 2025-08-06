
'use client';

import { useState, useEffect } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import useLocalStorage from '@/hooks/use-local-storage';
import { StickyNote, Save } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";

type NotesByDate = Record<string, string>;

interface QuickNotesProps {
  selectedDate: string;
}

export function QuickNotes({ selectedDate }: QuickNotesProps) {
  const [allNotes, setAllNotes] = useLocalStorage<NotesByDate>('quick-notes-by-date', {});
  const [currentNotes, setCurrentNotes] = useState(allNotes[selectedDate] || '');
  const { toast } = useToast();

  useEffect(() => {
    setCurrentNotes(allNotes[selectedDate] || '');
  }, [selectedDate, allNotes]);


  const handleSave = () => {
    const newNotes = { ...allNotes, [selectedDate]: currentNotes };
    setAllNotes(newNotes);
    toast({
        title: "Notes Saved",
        description: `Your notes for ${selectedDate} have been saved.`,
    });
  };

  return (
    <div className="h-full flex flex-col select-text">
       <div className="flex items-center justify-between mb-2">
         <h4 className="text-sm font-medium flex items-center gap-2">
           <StickyNote className="h-4 w-4 text-muted-foreground" />
           Quick Notes
         </h4>
        <Button onClick={handleSave} size="sm">
            <Save className="mr-2 h-4 w-4" /> Save
        </Button>
      </div>
      <div className="flex-grow">
        <Textarea
          placeholder="Jot down your thoughts for this day..."
          value={currentNotes}
          onChange={(e) => setCurrentNotes(e.target.value)}
          className="h-full w-full resize-none text-base min-h-[150px]"
        />
      </div>
    </div>
  );
}
