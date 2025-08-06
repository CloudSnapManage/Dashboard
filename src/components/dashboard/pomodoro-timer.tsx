
'use client';

import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Timer, Play, Pause, RotateCcw, Save } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import useLocalStorage from '@/hooks/use-local-storage';
import { useToast } from '@/hooks/use-toast';

type TimerMode = 'work' | 'shortBreak' | 'longBreak';

interface PomodoroSettings {
    work: number;
    shortBreak: number;
    longBreak: number;
}

interface PomodoroTimerProps {
  isSettingsOpen: boolean;
  setIsSettingsOpen: (isOpen: boolean) => void;
}

export function PomodoroTimer({ isSettingsOpen, setIsSettingsOpen }: PomodoroTimerProps) {
  const { toast } = useToast();
  const [settings, setSettings] = useLocalStorage<PomodoroSettings>('pomodoro-settings', {
    work: 25,
    shortBreak: 5,
    longBreak: 15,
  });
  const [tempSettings, setTempSettings] = useState<PomodoroSettings>(settings);

  const [mode, setMode] = useState<TimerMode>('work');
  const [totalSeconds, setTotalSeconds] = useState(settings.work * 60);
  const [secondsLeft, setSecondsLeft] = useState(settings.work * 60);
  const [isActive, setIsActive] = useState(false);

  const switchMode = useCallback((newMode: TimerMode) => {
    setIsActive(false);
    setMode(newMode);
    let newTotalSeconds;
    switch (newMode) {
      case 'shortBreak':
        newTotalSeconds = settings.shortBreak * 60;
        break;
      case 'longBreak':
        newTotalSeconds = settings.longBreak * 60;
        break;
      case 'work':
      default:
        newTotalSeconds = settings.work * 60;
        break;
    }
    setTotalSeconds(newTotalSeconds);
    setSecondsLeft(newTotalSeconds);
  }, [settings]);
  
  // Update timer when settings change
  useEffect(() => {
    switchMode(mode);
  }, [settings, switchMode, mode]);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isActive && secondsLeft > 0) {
      interval = setInterval(() => {
        setSecondsLeft((seconds) => seconds - 1);
      }, 1000);
    } else if (isActive && secondsLeft === 0) {
      // Automatically switch to the next mode
      const nextMode = mode === 'work' ? 'shortBreak' : 'work';
      switchMode(nextMode);
      new Audio('/notification.mp3').play().catch(e => console.log("Failed to play sound"));
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, secondsLeft, mode, switchMode]);

  const handleSaveSettings = () => {
    const newWork = Math.max(1, tempSettings.work);
    const newShortBreak = Math.max(1, tempSettings.shortBreak);
    const newLongBreak = Math.max(1, tempSettings.longBreak);

    const newSettings = { work: newWork, shortBreak: newShortBreak, longBreak: newLongBreak };
    setSettings(newSettings);
    setTempSettings(newSettings);
    setIsSettingsOpen(false);
    toast({
      title: 'Settings Saved',
      description: 'Your Pomodoro timer settings have been updated.',
    });
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const progress = totalSeconds > 0 ? (secondsLeft / totalSeconds) * 100 : 0;

  const toggleTimer = () => setIsActive(!isActive);
  const resetTimer = () => switchMode(mode);

  return (
    <>
    <Card className="h-full flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">Pomodoro Timer</CardTitle>
        <Timer className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent className="flex-grow flex flex-col items-center justify-center space-y-4">
        <Tabs value={mode} onValueChange={(value) => switchMode(value as TimerMode)} className="w-full">
          <TabsList className="grid w-full grid-cols-3 text-xs sm:text-sm">
            <TabsTrigger value="work">Work ({settings.work}m)</TabsTrigger>
            <TabsTrigger value="shortBreak">Break ({settings.shortBreak}m)</TabsTrigger>
            <TabsTrigger value="longBreak">L-Break ({settings.longBreak}m)</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="relative flex items-center justify-center">
            <Progress value={progress} className="h-32 w-32 sm:h-40 sm:w-40 rounded-full absolute -z-10" style={{'--progress': `${progress}%`, background: `conic-gradient(hsl(var(--primary)) calc(var(--progress)), hsl(var(--secondary)) 0)`}}/>
             <span className="text-4xl sm:text-5xl font-bold font-mono">{formatTime(secondsLeft)}</span>
        </div>
        <div className="flex items-center gap-4">
          <Button onClick={toggleTimer} size="lg" className="w-28 sm:w-32">
            {isActive ? <Pause className="mr-2" /> : <Play className="mr-2" />}
            {isActive ? 'Pause' : 'Start'}
          </Button>
          <Button onClick={resetTimer} variant="outline" size="icon">
            <RotateCcw className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
     <Dialog open={isSettingsOpen} onOpenChange={(isOpen) => { if(!isOpen) setTempSettings(settings); setIsSettingsOpen(isOpen); }}>
        <DialogContent
          className="w-[90vw] max-w-md rounded-lg animate-slide-in-from-top-centered data-[state=closed]:animate-slide-out-to-bottom-centered"
        >
          <DialogHeader>
            <DialogTitle>Pomodoro Settings</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="work-duration" className="text-right">
                Work
              </Label>
              <Input
                id="work-duration"
                type="number"
                min="1"
                value={tempSettings.work}
                onChange={(e) => setTempSettings({...tempSettings, work: parseInt(e.target.value, 10) || 1})}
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
                value={tempSettings.shortBreak}
                onChange={(e) => setTempSettings({...tempSettings, shortBreak: parseInt(e.target.value, 10) || 1})}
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
                value={tempSettings.longBreak}
                onChange={(e) => setTempSettings({...tempSettings, longBreak: parseInt(e.target.value, 10) || 1})}
                className="col-span-3"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => { setTempSettings(settings); setIsSettingsOpen(false); }}>Cancel</Button>
            <Button onClick={handleSaveSettings}>
                <Save className="mr-2" />
                Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
