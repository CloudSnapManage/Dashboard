import { CalendarWidget } from "@/components/dashboard/calendar";
import { Clock } from "@/components/dashboard/clock";
import { DailyQuote } from "@/components/dashboard/daily-quote";
import { PomodoroTimer } from "@/components/dashboard/pomodoro-timer";
import { QuickNotes } from "@/components/dashboard/quick-notes";
import { TodoList } from "@/components/dashboard/todo-list";
import { Weather } from "@/components/dashboard/weather";
import { LayoutDashboard } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen w-full bg-background text-foreground">
      <header className="p-4 sm:p-6 border-b sticky top-0 bg-background/80 backdrop-blur-sm z-10">
        <div className="container mx-auto flex items-center gap-4">
          <div className="p-2 bg-primary text-primary-foreground rounded-lg">
            <LayoutDashboard />
          </div>
          <h1 className="text-2xl font-bold font-headline text-foreground">
            OPPO Dashboard
          </h1>
        </div>
      </header>
      <main className="p-4 sm:p-6">
        <div className="container mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 auto-rows-fr gap-6">
          <div className="col-span-1 sm:col-span-1 lg:col-span-1">
            <Clock />
          </div>
          <div className="col-span-1 sm:col-span-1 lg:col-span-1">
            <Weather />
          </div>
          <div className="col-span-1 sm:col-span-2 lg:col-span-2">
            <PomodoroTimer />
          </div>
          <div className="col-span-1 sm:col-span-2 lg:col-span-2">
            <TodoList />
          </div>
          <div className="col-span-1 sm:col-span-2 lg:col-span-2">
            <QuickNotes />
          </div>
          <div className="col-span-1 sm:col-span-1 lg:col-span-1">
            <DailyQuote />
          </div>
          <div className="col-span-1 sm:col-span-1 lg:col-span-1">
             <CalendarWidget />
          </div>
        </div>
      </main>
    </div>
  );
}
