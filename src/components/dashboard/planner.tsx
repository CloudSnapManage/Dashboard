
'use client';

import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar } from '@/components/ui/calendar';
import { QuickNotes } from './quick-notes';
import { TodoList } from './todo-list';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { format } from 'date-fns';
import { NotebookText } from 'lucide-react';

export function PlannerWidget() {
  const [date, setDate] = React.useState<Date | undefined>(new Date());
  const selectedDate = date || new Date();
  const dateKey = format(selectedDate, 'yyyy-MM-dd');

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">Daily Planner</CardTitle>
        <NotebookText className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent className="flex-grow flex flex-col md:flex-row gap-4 p-4 overflow-hidden">
        <div className="flex items-center justify-center md:border-r md:pr-4">
            <Calendar
              mode="single"
              selected={date}
              onSelect={setDate}
              className="p-0"
            />
        </div>
        <Separator orientation="vertical" className="hidden md:block h-auto" />
        <Separator orientation="horizontal" className="md:hidden" />
        <div className="flex-grow flex flex-col overflow-hidden min-h-0">
          <h3 className="text-lg font-semibold mb-2 text-center md:text-left">
            Plan for {format(selectedDate, 'PPP')}
          </h3>
          <ScrollArea className="flex-grow">
            <div className="pr-4 space-y-6">
              <TodoList selectedDate={dateKey} />
              <Separator />
              <QuickNotes selectedDate={dateKey} />
            </div>
          </ScrollArea>
        </div>
      </CardContent>
    </Card>
  );
}
