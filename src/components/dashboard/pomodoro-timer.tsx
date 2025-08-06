'use client';

import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Timer, Play, Pause, RotateCcw } from 'lucide-react';

const WORK_MINS = 25;
const SHORT_BREAK_MINS = 5;
const LONG_BREAK_MINS = 15;

type TimerMode = 'work' | 'shortBreak' | 'longBreak';

export function PomodoroTimer() {
  const [mode, setMode] = useState<TimerMode>('work');
  const [totalSeconds, setTotalSeconds] = useState(WORK_MINS * 60);
  const [secondsLeft, setSecondsLeft] = useState(WORK_MINS * 60);
  const [isActive, setIsActive] = useState(false);

  const switchMode = useCallback((newMode: TimerMode) => {
    setIsActive(false);
    setMode(newMode);
    let newTotalSeconds;
    switch (newMode) {
      case 'shortBreak':
        newTotalSeconds = SHORT_BREAK_MINS * 60;
        break;
      case 'longBreak':
        newTotalSeconds = LONG_BREAK_MINS * 60;
        break;
      case 'work':
      default:
        newTotalSeconds = WORK_MINS * 60;
        break;
    }
    setTotalSeconds(newTotalSeconds);
    setSecondsLeft(newTotalSeconds);
  }, []);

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
      // Optionally play a sound notification here
      new Audio('/notification.mp3').play().catch(e => console.log("Failed to play sound"));
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, secondsLeft, mode, switchMode]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const progress = (secondsLeft / totalSeconds) * 100;

  const toggleTimer = () => setIsActive(!isActive);
  const resetTimer = () => switchMode(mode);

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">Pomodoro Timer</CardTitle>
        <Timer className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent className="flex-grow flex flex-col items-center justify-center space-y-4">
        <Tabs value={mode} onValueChange={(value) => switchMode(value as TimerMode)} className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="work">Work</TabsTrigger>
            <TabsTrigger value="shortBreak">Short Break</TabsTrigger>
            <TabsTrigger value="longBreak">Long Break</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="relative flex items-center justify-center">
            <Progress value={progress} className="h-32 w-32 rounded-full absolute -z-10" style={{'--progress': `${progress}%`, background: `conic-gradient(hsl(var(--primary)) calc(var(--progress)), hsl(var(--secondary)) 0)`}}/>
             <span className="text-5xl font-bold font-mono">{formatTime(secondsLeft)}</span>
        </div>
        <div className="flex items-center gap-4">
          <Button onClick={toggleTimer} size="lg" className="w-32">
            {isActive ? <Pause className="mr-2" /> : <Play className="mr-2" />}
            {isActive ? 'Pause' : 'Start'}
          </Button>
          <Button onClick={resetTimer} variant="outline" size="icon">
            <RotateCcw className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
