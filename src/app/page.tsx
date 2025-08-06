
'use client';

import { useState, TouchEvent, useEffect, useRef, useCallback } from 'react';
import { WeatherClock } from "@/components/dashboard/weather-clock";
import { PomodoroTimer, TimerMode } from "@/components/dashboard/pomodoro-timer";
import { DailyQuote } from '@/components/dashboard/daily-quote';
import { PlannerWidget } from '@/components/dashboard/planner';
import { Carousel, CarouselContent, CarouselItem } from "@/components/ui/carousel";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { ArrowUp, ArrowDown, GripVertical, Moon, Sun, Maximize, Minimize, Settings as SettingsIcon, Image as ImageIcon, LayoutList } from 'lucide-react';
import useLocalStorage from '@/hooks/use-local-storage';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { useToast } from '@/hooks/use-toast';
import { Switch } from '@/components/ui/switch';

const componentMap = {
  WeatherClock: { name: 'Weather & Clock', Component: WeatherClock },
  PomodoroTimer: { name: 'Pomodoro Timer', Component: PomodoroTimer },
  Planner: { name: 'Planner', Component: PlannerWidget },
  DailyQuote: { name: 'Daily Quote', Component: DailyQuote },
};

type WidgetKey = keyof typeof componentMap;

interface WidgetConfig {
  id: WidgetKey;
  enabled: boolean;
}

const defaultWidgetConfig: WidgetConfig[] = [
  { id: 'WeatherClock', enabled: true },
  { id: 'PomodoroTimer', enabled: true },
  { id: 'Planner', enabled: true },
  { id: 'DailyQuote', enabled: true },
];

interface PomodoroSettings {
    work: number;
    shortBreak: number;
    longBreak: number;
}

export default function Home() {
  const [touchStart, setTouchStart] = useState<{ x: number; y: number } | null>(null);
  const [isLayoutSettingsOpen, setIsLayoutSettingsOpen] = useState(false);
  const [isGeneralSettingsOpen, setIsGeneralSettingsOpen] = useState(false);
  const [isPomodoroSettingsOpen, setIsPomodoroSettingsOpen] = useState(false);
  const [isBackgroundSettingsOpen, setIsBackgroundSettingsOpen] = useState(false);
  const [isClient, setIsClient] = useState(false);

  const [widgetConfig, setWidgetConfig] = useLocalStorage<WidgetConfig[]>('dashboard-widget-config', defaultWidgetConfig);
  const [theme, setTheme] = useLocalStorage<'light' | 'dark'>('dashboard-theme', 'light');
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Background Settings
  const { toast } = useToast();
  const [bgImageUrl, setBgImageUrl] = useLocalStorage<string>('dashboard-bg-image', '');
  const [bgBlur, setBgBlur] = useLocalStorage<number>('dashboard-bg-blur', 4);
  const [tempBgUrl, setTempBgUrl] = useState('');

  const tapCount = useRef(0);
  const tapTimeout = useRef<NodeJS.Timeout | null>(null);

  // Pomodoro state lifted up
  const [pomodoroSettings, setPomodoroSettings] = useLocalStorage<PomodoroSettings>('pomodoro-settings', {
    work: 25,
    shortBreak: 5,
    longBreak: 15,
  });
  const [pomodoroMode, setPomodoroMode] = useState<TimerMode>('work');
  const [pomodoroTotalSeconds, setPomodoroTotalSeconds] = useState(pomodoroSettings.work * 60);
  const [pomodoroSecondsLeft, setPomodoroSecondsLeft] = useState(pomodoroSettings.work * 60);
  const [isPomodoroActive, setIsPomodoroActive] = useState(false);
  
  const switchPomodoroMode = useCallback((newMode: TimerMode) => {
    setIsPomodoroActive(false);
    setPomodoroMode(newMode);
    let newTotalSeconds;
    switch (newMode) {
      case 'shortBreak':
        newTotalSeconds = pomodoroSettings.shortBreak * 60;
        break;
      case 'longBreak':
        newTotalSeconds = pomodoroSettings.longBreak * 60;
        break;
      case 'work':
      default:
        newTotalSeconds = pomodoroSettings.work * 60;
        break;
    }
    setPomodoroTotalSeconds(newTotalSeconds);
    setPomodoroSecondsLeft(newTotalSeconds);
  }, [pomodoroSettings]);

  useEffect(() => {
    setIsClient(true);
    setTempBgUrl(bgImageUrl);

    setWidgetConfig(prevConfig => {
      const allKnownIds = Object.keys(componentMap);
      const currentConfigIds = new Set(prevConfig.map(c => c.id));
      
      const newConfig = [...prevConfig];

      // Add new widgets from default config if they don't exist
      defaultWidgetConfig.forEach(defaultWidget => {
        if (!currentConfigIds.has(defaultWidget.id)) {
          newConfig.push(defaultWidget);
        }
      });
      
      // Filter out any widgets that are no longer in componentMap
      return newConfig.filter(c => allKnownIds.includes(c.id));
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);
  
  // Pomodoro timer effect
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isPomodoroActive && pomodoroSecondsLeft > 0) {
      interval = setInterval(() => {
        setPomodoroSecondsLeft((seconds) => seconds - 1);
      }, 1000);
    } else if (isPomodoroActive && pomodoroSecondsLeft === 0) {
      const nextMode = pomodoroMode === 'work' ? 'shortBreak' : 'work';
      switchPomodoroMode(nextMode);
      new Audio('/notification.mp3').play().catch(e => console.log("Failed to play sound"));
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPomodoroActive, pomodoroSecondsLeft, pomodoroMode, switchPomodoroMode]);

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
    const touch = e.touches[0];
     if (touch) {
      setTouchStart({ x: touch.clientX, y: touch.clientY });
    }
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
      // Tap logic is now handled by onClick/handleTap for consistency
      return;
    }
    
    setTouchStart(null);
  };
  
  const moveWidget = (index: number, direction: 'up' | 'down') => {
    const newConfig = [...widgetConfig];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;

    if (targetIndex >= 0 && targetIndex < newConfig.length) {
      const temp = newConfig[index];
      newConfig[index] = newConfig[targetIndex];
      newConfig[targetIndex] = temp;
      setWidgetConfig(newConfig);
    }
  };

  const toggleWidget = (id: WidgetKey) => {
    setWidgetConfig(prevConfig =>
      prevConfig.map(widget =>
        widget.id === id ? { ...widget, enabled: !widget.enabled } : widget
      )
    );
  };

  const handleBgImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        toast({
          variant: 'destructive',
          title: 'Image Too Large',
          description: 'Please select an image smaller than 5MB.',
        });
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string;
        setBgImageUrl(dataUrl);
        setTempBgUrl(dataUrl);
        toast({ title: 'Background Updated', description: 'Your new background has been applied.' });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveBgUrl = () => {
    setBgImageUrl(tempBgUrl);
    toast({ title: 'Background Updated', description: 'Your new background has been applied.' });
  };
  
  const enabledWidgets = widgetConfig.filter(w => w.enabled);

  if (!isClient) {
    return (
       <div className="w-full h-screen bg-background flex items-center justify-center">
         <div className="animate-pulse text-muted-foreground">Loading Dashboard...</div>
       </div>
    );
  }

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onClick={handleTap}
      className="w-full h-screen bg-background"
    >
      <Carousel className="w-full h-full">
        <CarouselContent>
           {enabledWidgets.map((widget) => {
              const widgetKey = widget.id;
              const WidgetInfo = componentMap[widgetKey];
              if (!WidgetInfo) return null; // Failsafe render
              const WidgetComponent = WidgetInfo.Component;

              const props: any = {};
              if (widgetKey === 'PomodoroTimer') {
                props.isSettingsOpen = isPomodoroSettingsOpen;
                props.setIsSettingsOpen = setIsPomodoroSettingsOpen;
                props.settings = pomodoroSettings;
                props.setSettings = setPomodoroSettings;
                props.mode = pomodoroMode;
                props.totalSeconds = pomodoroTotalSeconds;
                props.secondsLeft = pomodoroSecondsLeft;
                props.isActive = isPomodoroActive;
                props.setIsActive = setIsPomodoroActive;
                props.switchMode = switchPomodoroMode;
              }
              if (widgetKey === 'WeatherClock') {
                props.onSettingsClick = () => setIsGeneralSettingsOpen(true);
                props.bgImageUrl = bgImageUrl;
                props.bgBlur = bgBlur;
                props.pomodoroStatus = {
                    isActive: isPomodoroActive,
                    mode: pomodoroMode,
                    secondsLeft: pomodoroSecondsLeft,
                };
              }

              return (
                <CarouselItem key={widgetKey}>
                  <div className="h-screen w-full p-4 sm:p-6 md:p-8 flex items-center justify-center">
                    <div className="w-full h-full max-w-none">
                      <WidgetComponent {...props} />
                    </div>
                  </div>
                </CarouselItem>
              );
            })}
        </CarouselContent>
      </Carousel>

      {/* Layout Settings Sheet */}
      <Sheet open={isLayoutSettingsOpen} onOpenChange={setIsLayoutSettingsOpen}>
        <SheetContent side="right" className="w-[85vw] sm:w-[400px]">
          <SheetHeader>
            <SheetTitle>Customize Layout</SheetTitle>
          </SheetHeader>
          <div className="flex-grow overflow-y-auto pr-4 py-4">
            <ul className="space-y-2">
                {widgetConfig.map((widget, index) => {
                    const WidgetInfo = componentMap[widget.id];
                    if (!WidgetInfo) return null;
                    return (
                        <li key={widget.id} className="flex items-center justify-between p-3 rounded-lg bg-secondary">
                            <div className="flex items-center gap-4">
                                <GripVertical className="h-5 w-5 text-muted-foreground" />
                                <span className="font-medium">{WidgetInfo.name}</span>
                            </div>
                            <div className="flex items-center gap-1">
                                <Switch
                                  checked={widget.enabled}
                                  onCheckedChange={() => toggleWidget(widget.id)}
                                />
                                <Button variant="ghost" size="icon" onClick={() => moveWidget(index, 'up')} disabled={index === 0}>
                                    <ArrowUp className="h-4 w-4" />
                                </Button>
                                <Button variant="ghost" size="icon" onClick={() => moveWidget(index, 'down')} disabled={index === widgetConfig.length - 1}>
                                    <ArrowDown className="h-4 w-4" />
                                </Button>
                            </div>
                        </li>
                    )
                })}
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
          <div className="py-4 grid grid-cols-2 sm:grid-cols-2 gap-4">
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
               <button onClick={() => { setIsGeneralSettingsOpen(false); setIsBackgroundSettingsOpen(true); }} className="flex flex-col items-center justify-center gap-2 p-4 rounded-lg bg-secondary text-secondary-foreground hover:bg-secondary/80 aspect-square transition-colors">
                  <ImageIcon className="h-8 w-8" />
                  <span className="text-sm font-medium">Background</span>
              </button>
              <button onClick={() => { setIsGeneralSettingsOpen(false); setIsLayoutSettingsOpen(true); }} className="flex flex-col items-center justify-center gap-2 p-4 rounded-lg bg-secondary text-secondary-foreground hover:bg-secondary/80 aspect-square transition-colors">
                  <LayoutList className="h-8 w-8" />
                  <span className="text-sm font-medium">Layout</span>
              </button>
          </div>
        </SheetContent>
      </Sheet>

       {/* Background Settings Sheet */}
       <Sheet open={isBackgroundSettingsOpen} onOpenChange={setIsBackgroundSettingsOpen}>
        <SheetContent side="right" className="w-[85vw] sm:w-[400px]">
          <SheetHeader>
            <SheetTitle>Customize Background</SheetTitle>
          </SheetHeader>
          <div className="py-4 space-y-6">
            <div className="space-y-2">
              <Label htmlFor="bg-url">Image URL</Label>
              <div className="flex gap-2">
                <Input id="bg-url" value={tempBgUrl} onChange={(e) => setTempBgUrl(e.target.value)} placeholder="Paste image URL here" />
                <Button onClick={handleSaveBgUrl}>Apply</Button>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="bg-upload">Upload from Device</Label>
              <Input id="bg-upload" type="file" accept="image/*" onChange={handleBgImageUpload} />
            </div>
             <div className="space-y-2">
              <Label>Blur Intensity: {bgBlur}px</Label>
              <Slider
                value={[bgBlur]}
                onValueChange={(value) => setBgBlur(value[0])}
                min={0}
                max={40}
                step={1}
              />
            </div>
            {bgImageUrl && (
                <Button variant="destructive" onClick={() => { setBgImageUrl(''); setTempBgUrl(''); }}>Remove Background</Button>
            )}
          </div>
        </SheetContent>
      </Sheet>

      {/* Pomodoro Settings Sheet */}
      <Sheet open={isPomodoroSettingsOpen} onOpenChange={setIsPomodoroSettingsOpen}>
        <SheetContent side="right" className="w-[85vw] sm:w-[400px]">
          <SheetHeader>
            <SheetTitle>Pomodoro Settings</SheetTitle>
          </SheetHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="work-duration" className="text-right">
                Work
              </Label>
              <Input
                id="work-duration"
                type="number"
                min="1"
                value={pomodoroSettings.work}
                onChange={(e) => setPomodoroSettings({...pomodoroSettings, work: parseInt(e.target.value, 10) || 1})}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="short-break-duration" className="text-right">
                Short Break
              </Label>
              <Input
                id="short-break-duration"
                type="number"
                min="1"
                value={pomodoroSettings.shortBreak}
                onChange={(e) => setPomodoroSettings({...pomodoroSettings, shortBreak: parseInt(e.target.value, 10) || 1})}
                className="col-span-3"
              />
            </div>
             <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="long-break-duration" className="text-right">
                Long Break
              </Label>
              <Input
                id="long-break-duration"
                type="number"
                min="1"
                value={pomodoroSettings.longBreak}
                onChange={(e) => setPomodoroSettings({...pomodoroSettings, longBreak: parseInt(e.target.value, 10) || 1})}
                className="col-span-3"
              />
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );

    