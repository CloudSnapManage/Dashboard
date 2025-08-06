import { CalendarWidget } from "@/components/dashboard/calendar";
import { WeatherClock } from "@/components/dashboard/weather-clock";
import { DailyQuote } from "@/components/dashboard/daily-quote";
import { PomodoroTimer } from "@/components/dashboard/pomodoro-timer";
import { QuickNotes } from "@/components/dashboard/quick-notes";
import { TodoList } from "@/components/dashboard/todo-list";
import { Carousel, CarouselContent, CarouselItem } from "@/components/ui/carousel";

export default function Home() {
  return (
    <Carousel className="w-full h-screen">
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
  );
}
