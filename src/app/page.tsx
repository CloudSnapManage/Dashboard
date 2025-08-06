
'use client';

import { useState, TouchEvent, useEffect } from 'react';
import { CalendarWidget } from "@/components/dashboard/calendar";
import { WeatherClock } from "@/components/dashboard/weather-clock";
import { DailyQuote } from "@/components/dashboard/daily-quote";
import { PomodoroTimer } from "@/components/dashboard/pomodoro-timer";
import { QuickNotes } from "@/components/dashboard/quick-notes";
import { TodoList } from "@/components/dashboard/todo-list";
import { Carousel, CarouselContent, CarouselItem } from "@/components/ui/carousel";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { ArrowUp, ArrowDown, GripVertical } from 'lucide-react';
import useLocalStorage from '@/hooks/use-local-storage';

const componentMap = {
  WeatherClock: { name: 'Weather & Clock', Component: WeatherClock },
  PomodoroTimer: { name: 'Pomodoro Timer', Component: PomodoroTimer },
  TodoList: { name: 'To-Do List', Component: TodoList },
  QuickNotes: { name: 'Quick Notes', Component: QuickNotes },
  DailyQuote: { name: 'Daily Quote', Component: DailyQuote },
  CalendarWidget: { name: 'Calendar', Component: CalendarWidget },
};

type WidgetKey = keyof typeof componentMap;

const defaultWidgets: WidgetKey[] = [
  'WeatherClock',
  'PomodoroTimer',
  'TodoList',
  'QuickNotes',
  'DailyQuote',
  'CalendarWidget',
];


export default function Home() {
  const [touchStart, setTouchStart] = useState<{ x: number; y: number } | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [widgets, setWidgets] = useLocalStorage<WidgetKey[]>('dashboard-widgets-order', defaultWidgets);

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  const handleTouchStart = (e: TouchEvent) => {
    setTouchStart({
        x: e.touches[0].clientX,
        y: e.touches[0].clientY
    });
  };

  const handleTouchEnd = (e: TouchEvent) => {
    if (!touchStart) {
      return;
    }

    const touchEndY = e.changedTouches[0].clientY;
    const deltaY = touchStart.y - touchEndY;

    // Swipe Up: Toggle Fullscreen
    if (deltaY > 50) {
        if (isFullscreen) {
            if (document.exitFullscreen) document.exitFullscreen().catch(console.error);
        } else {
            const elem = document.documentElement;
            if (elem.requestFullscreen) elem.requestFullscreen().catch(console.error);
        }
    }

    // Swipe Down: Open Settings
    if (deltaY < -50) {
        setIsSettingsOpen(true);
    }


    setTouchStart(null);
  };
  
  const moveWidget = (index: number, direction: 'up' | 'down') => {
    const newWidgets = [...widgets];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;

    if (targetIndex >= 0 && targetIndex < newWidgets.length) {
      const temp = newWidgets[index];
      newWidgets[index] = newWidgets[targetIndex];
      newWidgets[targetIndex] = temp;
      setWidgets(newWidgets);
    }
  };


  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="w-full h-screen bg-background"
    >
      <Carousel className="w-full h-full">
        <CarouselContent>
           {widgets.map((widgetKey) => {
              const { Component } = componentMap[widgetKey];
              return (
                <CarouselItem key={widgetKey}>
                  <div className="h-screen w-full p-4 sm:p-6">
                    <Component />
                  </div>
                </CarouselItem>
              );
            })}
        </CarouselContent>
      </Carousel>
      <Sheet open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
        <SheetContent side="bottom" className="h-[80vh] flex flex-col">
          <SheetHeader>
            <SheetTitle>Customize Layout</SheetTitle>
          </SheetHeader>
          <div className="flex-grow overflow-y-auto pr-4">
            <ul className="space-y-2">
                {widgets.map((widgetKey, index) => (
                    <li key={widgetKey} className="flex items-center justify-between p-3 rounded-lg bg-secondary">
                        <div className="flex items-center gap-4">
                            <GripVertical className="h-5 w-5 text-muted-foreground" />
                            <span className="font-medium">{componentMap[widgetKey].name}</span>
                        </div>
                        <div className="flex items-center gap-1">
                             <Button variant="ghost" size="icon" onClick={() => moveWidget(index, 'up')} disabled={index === 0}>
                                <ArrowUp className="h-4 w-4" />
                            </Button>
                             <Button variant="ghost" size="icon" onClick={() => moveWidget(index, 'down')} disabled={index === widgets.length - 1}>
                                <ArrowDown className="h-4 w-4" />
                            </Button>
                        </div>
                    </li>
                ))}
            </ul>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
