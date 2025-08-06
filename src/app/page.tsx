
'use client';

import { useState, TouchEvent, useEffect, useRef } from 'react';
import { CalendarWidget } from "@/components/dashboard/calendar";
import { WeatherClock } from "@/components/dashboard/weather-clock";
import { DailyQuote } from "@/components/dashboard/daily-quote";
import { PomodoroTimer } from "@/components/dashboard/pomodoro-timer";
import { QuickNotes } from "@/components/dashboard/quick-notes";
import { TodoList } from "@/components/dashboard/todo-list";
import { Carousel, CarouselContent, CarouselItem } from "@/components/ui/carousel";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { ArrowUp, ArrowDown, GripVertical, Moon, Sun, Maximize, Minimize, Settings as SettingsIcon } from 'lucide-react';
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
  const [isLayoutSettingsOpen, setIsLayoutSettingsOpen] = useState(false);
  const [isGeneralSettingsOpen, setIsGeneralSettingsOpen] = useState(false);
  const [isPomodoroSettingsOpen, setIsPomodoroSettingsOpen] = useState(false);
  const [widgets, setWidgets] = useLocalStorage<WidgetKey[]>('dashboard-widgets-order', defaultWidgets);
  const [theme, setTheme] = useLocalStorage<'light' | 'dark'>('dashboard-theme', 'light');
  const [isFullscreen, setIsFullscreen] = useState(false);

  const tapCount = useRef(0);
  const tapTimeout = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prevTheme => prevTheme === 'light' ? 'dark' : 'light');
  };

  const openFullscreen = () => {
    const elem = document.documentElement;
    if (elem.requestFullscreen) {
      elem.requestFullscreen().catch(err => console.error(`Error attempting to enable full-screen mode: ${err.message} (${err.name})`));
    }
  };

  const closeFullscreen = () => {
    if (document.exitFullscreen) {
      document.exitFullscreen().catch(err => console.error(`Error attempting to exit full-screen mode: ${err.message} (${err.name})`));;
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      openFullscreen();
    } else {
      closeFullscreen();
    }
  };

  useEffect(() => {
    const fullscreenChangeHandler = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', fullscreenChangeHandler);
    return () => document.removeEventListener('fullscreenchange', fullscreenChangeHandler);
  }, []);

  const handleTap = () => {
    tapCount.current += 1;

    if (tapTimeout.current) {
        clearTimeout(tapTimeout.current);
    }

    if (tapCount.current === 4) {
        toggleFullscreen();
        tapCount.current = 0;
    } else {
        tapTimeout.current = setTimeout(() => {
            tapCount.current = 0;
        }, 800); // Reset after 800ms
    }
  }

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

    const touchEndX = e.changedTouches[0].clientX;
    const touchEndY = e.changedTouches[0].clientY;
    
    const deltaX = touchEndX - touchStart.x;
    const deltaY = touchEndY - touchStart.y;
    
    // Check if it's a tap (minimal movement)
    if (Math.abs(deltaX) < 10 && Math.abs(deltaY) < 10) {
      handleTap();
    }

    // Swipe Down: Open Layout Settings
    if (deltaY > 50 && Math.abs(deltaX) < 50) {
        setIsLayoutSettingsOpen(true);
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
      onClick={handleTap}
      className="w-full h-screen bg-background"
    >
      <Carousel className="w-full h-full">
        <CarouselContent>
           {widgets.map((widgetKey) => {
              const WidgetComponent = componentMap[widgetKey].Component;
              const props: any = {};
              if (widgetKey === 'PomodoroTimer') {
                props.isSettingsOpen = isPomodoroSettingsOpen;
                props.setIsSettingsOpen = setIsPomodoroSettingsOpen;
              }
              if (widgetKey === 'WeatherClock') {
                props.onSettingsClick = () => setIsGeneralSettingsOpen(true);
              }

              return (
                <CarouselItem key={widgetKey}>
                  <div className="h-screen w-full p-4 sm:p-6">
                    <WidgetComponent {...props} />
                  </div>
                </CarouselItem>
              );
            })}
        </CarouselContent>
      </Carousel>

      {/* Layout Settings Sheet */}
      <Sheet open={isLayoutSettingsOpen} onOpenChange={setIsLayoutSettingsOpen}>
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

      {/* General Settings Sheet */}
      <Sheet open={isGeneralSettingsOpen} onOpenChange={setIsGeneralSettingsOpen}>
        <SheetContent side="left" className="w-[85vw] sm:w-[400px]">
          <SheetHeader>
            <SheetTitle>Settings</SheetTitle>
          </SheetHeader>
          <div className="py-4 grid grid-cols-2 gap-4">
              <button onClick={toggleTheme} className="flex flex-col items-center justify-center gap-2 p-4 rounded-lg bg-secondary text-secondary-foreground hover:bg-secondary/80 aspect-square transition-colors">
                  {theme === 'light' ? <Moon className="h-8 w-8" /> : <Sun className="h-8 w-8" />}
                  <span className="text-sm font-medium">{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>
              </button>
              <button onClick={toggleFullscreen} className="flex flex-col items-center justify-center gap-2 p-4 rounded-lg bg-secondary text-secondary-foreground hover:bg-secondary/80 aspect-square transition-colors">
                  {isFullscreen ? <Minimize className="h-8 w-8" /> : <Maximize className="h-8 w-8" />}
                  <span className="text-sm font-medium">{isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}</span>
              </button>
               <button onClick={() => { setIsGeneralSettingsOpen(false); setIsPomodoroSettingsOpen(true); }} className="flex flex-col items-center justify-center gap-2 p-4 rounded-lg bg-secondary text-secondary-foreground hover:bg-secondary/80 aspect-square transition-colors">
                  <SettingsIcon className="h-8 w-8" />
                  <span className="text-sm font-medium">Pomodoro</span>
              </button>
          </div>
        </SheetContent>
      </Sheet>

    </div>
  );
}
