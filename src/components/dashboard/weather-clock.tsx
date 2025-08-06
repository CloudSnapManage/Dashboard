'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Sun, Wind, Droplets } from 'lucide-react';
import Image from 'next/image';
import { useState, useEffect } from 'react';

export function WeatherClock() {
  // Placeholder data - replace with API call
  const weatherData = {
    city: 'Cyber City',
    temperature: 28,
    condition: 'Partly Cloudy',
    humidity: 65,
    windSpeed: 12,
  };
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timerId = setInterval(() => {
      setTime(new Date());
    }, 1000);
    return () => clearInterval(timerId);
  }, []);

  return (
    <Card className="h-full flex flex-col relative overflow-hidden">
      <Image
        src="https://placehold.co/600x400.png"
        alt="Weather background"
        layout="fill"
        objectFit="cover"
        className="absolute inset-0 z-0 opacity-20"
        data-ai-hint="sky clouds"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/60 to-background z-10" />
      <div className="relative z-20 flex flex-col h-full text-center">
        <CardHeader>
          <CardTitle className="text-2xl">{weatherData.city}</CardTitle>
          <CardDescription className="text-base">{weatherData.condition}</CardDescription>
        </CardHeader>
        <CardContent className="flex-grow flex flex-col justify-center items-center">
            <div className="text-7xl font-bold font-headline tracking-tighter">
                {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
            <p className="text-lg text-muted-foreground">
                {time.toLocaleDateString([], {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
                })}
            </p>
        </CardContent>
        <CardContent className="flex-grow-0 flex flex-col justify-end">
            <div className="flex items-end justify-between">
                <div className="flex items-start">
                    <span className="text-7xl font-bold font-headline">{weatherData.temperature}</span>
                    <span className="text-2xl font-medium mt-1">°C</span>
                </div>
                <Sun className="h-16 w-16 text-yellow-400" />
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm mt-4">
                <div className="flex items-center justify-center gap-2">
                    <Droplets className="h-4 w-4 text-muted-foreground" />
                    <span>Humidity: {weatherData.humidity}%</span>
                </div>
                <div className="flex items-center justify-center gap-2">
                    <Wind className="h-4 w-4 text-muted-foreground" />
                    <span>Wind: {weatherData.windSpeed} km/h</span>
                </div>
            </div>
        </CardContent>
      </div>
    </Card>
  );
}
