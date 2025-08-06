
'use client';

import { useState, TouchEvent, useEffect } from 'react';
import { CalendarWidget } from "@/components/dashboard/calendar";
import { WeatherClock } from "@/components/dashboard/weather-clock";
import { DailyQuote } from "@/components/dashboard/daily-quote";
import { PomodoroTimer } from "@/components/dashboard/pomodoro-timer";
import { QuickNotes } from "@/components/dashboard/quick-notes";
import { TodoList } from "@/components/dashboard/todo-list";
import { Carousel, CarouselContent, CarouselItem } from "@/components/ui/carousel";

export default function Home() {
  const [touchStartY, setTouchStartY] = useState<number | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', onFullscreenChange);

    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);


  const handleTouchStart = (e: TouchEvent) => {
    setTouchStartY(e.touches[0].clientY);
  };

  const handleTouchEnd = (e: TouchEvent) => {
    if (touchStartY === null) {
      return;
    }

    const touchEndY = e.changedTouches[0].clientY;
    const deltaY = touchStartY - touchEndY;

    // Swipe up gesture
    if (deltaY > 50) { // 50px threshold for swipe
        if (isFullscreen) {
            if (document.exitFullscreen) {
                document.exitFullscreen().catch((err) => {
                    console.error(`Error attempting to exit full-screen mode: ${err.message} (${err.name})`);
                });
            }
        } else {
            const elem = document.documentElement;
            if (elem.requestFullscreen) {
                elem.requestFullscreen().catch((err) => {
                console.error(`Error attempting to enable full-screen mode: ${err.message} (${err.name})`);
                });
            }
        }
    }

    setTouchStartY(null);
  };

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="w-full h-screen"
    >
      <Carousel className="w-full h-full">
        <CarouselContent>
          <CarouselItem>
            <div className="h-screen w-full p-4 sm:p-6">
              <WeatherClock />
            </div>
          </CarouselItem>
          <CarouselItem>
            <div className="h-screen w-full p-4 sm:p-6">
              <PomodoroTimer />
            </div>
          </CarouselItem>
          <CarouselItem>
            <div className="h-screen w-full p-4 sm:p-6">
              <TodoList />
            </div>
          </CarouselItem>
          <CarouselItem>
            <div className="h-screen w-full p-4 sm:p-6">
              <QuickNotes />
            </div>
          </CarouselItem>
          <CarouselItem>
            <div className="h-screen w-full p-4 sm:p-6">
              <DailyQuote />
            </div>
          </CarouselItem>
          <CarouselItem>
            <div className="h-screen w-full p-4 sm:p-6">
              <CalendarWidget />
            </div>
          </CarouselItem>
        </CarouselContent>
      </Carousel>
    </div>
  );
}
