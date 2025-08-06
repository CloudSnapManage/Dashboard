
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Sun, Wind, Droplets, LocateFixed, Edit, Battery, RefreshCw } from 'lucide-react';
import Image from 'next/image';
import { useState, useEffect, useTransition } from 'react';
import { getWeatherDataByCoords, getWeatherDataByCity, fetchDailyQuote } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '../ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from '../ui/dialog';
import { Input } from '../ui/input';
import useLocalStorage from '@/hooks/use-local-storage';
import { TimerMode } from './pomodoro-timer';
import { cn } from '@/lib/utils';


type WeatherData = {
    city: string;
    temperature: number;
    condition: string;
    humidity: number;
    windSpeed: number;
    icon: string;
};

type Quote = {
  quote: string;
  author: string;
};

interface PomodoroStatus {
    isActive: boolean;
    mode: TimerMode;
    secondsLeft: number;
}

interface WeatherClockProps {
  onSettingsClick?: () => void;
  bgImageUrl?: string;
  bgBlur?: number;
  pomodoroStatus?: PomodoroStatus;
}

const formatPomodoroTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

export function WeatherClock({ onSettingsClick, bgImageUrl, bgBlur = 4, pomodoroStatus }: WeatherClockProps) {
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [time, setTime] = useState<Date | null>(null);
  const [batteryLevel, setBatteryLevel] = useState<number | null>(null);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [customLocation, setCustomLocation] = useLocalStorage<string | null>('dashboard-custom-location', null);
  const [locationInput, setLocationInput] = useState('');
  const [timeShadow, setTimeShadow] = useState('');
  const [isClient, setIsClient] = useState(false);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [isQuotePending, startQuoteTransition] = useTransition();

  const getOfflineQuote = async () => {
    try {
      const response = await fetch('/quotes_offline.json');
      if (!response.ok) throw new Error('Offline quotes not found');
      const quotes: Quote[] = await response.json();
      const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
      setQuote(randomQuote);
    } catch (error) {
      console.error("Failed to load offline quote:", error);
      // Final fallback
      if (!quote) {
        setQuote({ quote: 'The best way to predict the future is to create it.', author: 'Peter Drucker' });
      }
    }
  };

  const handleFetchQuote = () => {
    startQuoteTransition(async () => {
      const result = await fetchDailyQuote('inspiration');
      if (result.success && result.data) {
        setQuote(result.data);
      } else {
        console.error("Failed to fetch daily quote, using offline fallback.", result.error);
        await getOfflineQuote();
      }
    });
  };

  useEffect(() => {
    setIsClient(true);
    handleFetchQuote();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchWeather = (city: string) => {
    setError(null);
    startTransition(async () => {
        const result = await getWeatherDataByCity(city);
        if (result.success && result.data) {
            setWeatherData(result.data);
            setError(null);
        } else {
            setError(result.error || 'Failed to fetch weather.');
            setWeatherData(null);
            toast({ variant: 'destructive', title: 'Weather Error', description: result.error });
        }
    });
  };
  
  const fetchWeatherByCoords = (lat: number, lon: number) => {
    setError(null);
     startTransition(async () => {
        const result = await getWeatherDataByCoords(lat, lon);
        if (result.success && result.data) {
            setWeatherData(result.data);
            setCustomLocation(result.data.city); // Save the fetched city
             setError(null);
        } else {
            setError(result.error || 'Failed to fetch weather.');
            setWeatherData(null);
            toast({ variant: 'destructive', title: 'Weather Error', description: result.error });
        }
    });
  }

  const requestLocationAccess = () => {
    setError(null);
    startTransition(() => {
        if ('geolocation' in navigator) {
          navigator.geolocation.getCurrentPosition(
            (position) => {
              fetchWeatherByCoords(position.coords.latitude, position.coords.longitude);
            },
            (err) => {
              console.error(`Geolocation error: ${err.message}`);
              setError('Could not get location. Please set one manually.');
              toast({ variant: 'destructive', title: 'Location Error', description: 'Could not access your location. Please grant permission or set it manually.'});
            }
          );
        } else {
            setError('Geolocation is not supported by your browser.');
            toast({ variant: 'destructive', title: 'Compatibility Error', description: 'Geolocation not supported.'});
        }
    });
  };

  const handleLocationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (locationInput.trim()) {
      setCustomLocation(locationInput.trim());
      fetchWeather(locationInput.trim());
      setIsLocationModalOpen(false);
    }
  }


  useEffect(() => {
    if (customLocation) {
        fetchWeather(customLocation);
    } else {
        requestLocationAccess();
    }
    
    const timerId = setInterval(() => {
      if (document.visibilityState === 'visible') {
        const now = new Date();
        setTime(now);

        // Dynamic shadow effect
        const angle = (now.getSeconds() + now.getMilliseconds() / 1000) * 6; // 360 / 60
        const x = Math.cos(angle * Math.PI / 180) * 2;
        const y = Math.sin(angle * Math.PI / 180) * 2;
        setTimeShadow(`${x}px ${y}px 10px hsla(var(--foreground), 0.5)`);
      }
    }, 1000);

    const updateBatteryStatus = (battery: any) => {
        setBatteryLevel(Math.round(battery.level * 100));
    };

    if ('getBattery' in navigator) {
      try {
        (navigator as any).getBattery().then((battery: any) => {
            updateBatteryStatus(battery);
            battery.addEventListener('levelchange', () => updateBatteryStatus(battery));
        }).catch((err: any) => {
            console.warn("Battery status API not available or permission denied:", err);
            setBatteryLevel(null);
        });
      } catch (err) {
        console.warn("Error accessing battery status API:", err);
        setBatteryLevel(null);
      }
    } else {
        setBatteryLevel(null);
    }

    return () => {
        clearInterval(timerId);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customLocation]);
  
  const loading = isPending;

  const pomodoroModeText = pomodoroStatus?.mode === 'work' ? 'Work' : pomodoroStatus?.mode === 'shortBreak' ? 'Break' : 'L-Break';

  const pomodoroBgClass = pomodoroStatus?.isActive
  ? {
      work: 'pomodoro-work',
      shortBreak: 'pomodoro-short-break',
      longBreak: 'pomodoro-long-break',
    }[pomodoroStatus.mode]
  : '';


  if (!isClient) {
    return (
        <Card className="h-full flex flex-col relative overflow-hidden text-foreground bg-transparent">
            <div className="relative z-20 flex flex-col h-full text-center p-4 sm:p-6">
                <Skeleton className="h-8 w-1/2 mx-auto" />
                <div className="flex-grow flex flex-col justify-center items-center">
                    <Skeleton className="w-64 h-20" />
                    <Skeleton className="w-48 h-6 mt-2" />
                </div>
                 <div className="flex items-end justify-between">
                    <Skeleton className="w-24 h-24" />
                    <Skeleton className="w-16 h-16 rounded-full" />
                </div>
            </div>
        </Card>
    );
  }

  return (
    <Card className="h-full flex flex-col relative overflow-hidden text-foreground bg-transparent">
       {bgImageUrl && (
         <div 
            className="absolute inset-0 z-0 bg-cover bg-center transition-all duration-500"
            style={{ 
                backgroundImage: `url(${bgImageUrl})`, 
                filter: `blur(${bgBlur}px)` 
            }}
          />
      )}
      <div 
        className="absolute inset-0 z-10"
        style={{
          background: `radial-gradient(circle at center, transparent 40%, hsl(var(--background)) 90%)`,
        }}
      />
      
      {pomodoroBgClass && (
        <div className={cn('absolute inset-0 z-10 opacity-70 transition-all duration-500', pomodoroBgClass)} />
      )}
      
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/60 to-background z-10" />

      <div className="relative z-20 flex flex-col h-full text-center">
        <CardHeader className="pt-2 px-4 flex-shrink-0">
           {batteryLevel !== null && (
            <button 
                onClick={onSettingsClick} 
                className="absolute top-2 left-2 z-30 flex items-center gap-2 text-xs font-medium text-foreground bg-background/50 backdrop-blur-sm px-2 py-1 rounded-full cursor-pointer hover:bg-background/70 transition-colors"
            >
                <Battery className="h-3 w-3" />
                <span>{batteryLevel}%</span>
            </button>
          )}
          {pomodoroStatus?.isActive && (
             <div className="absolute top-2 right-2 z-30 flex items-center gap-2 text-xs font-medium text-foreground bg-background/50 backdrop-blur-sm px-2 py-1 rounded-full">
                <span>{pomodoroModeText}: {formatPomodoroTime(pomodoroStatus.secondsLeft)}</span>
            </div>
          )}
          <div className="flex justify-center items-center gap-1 mt-1">
            {loading ? (
              <Skeleton className="h-5 w-2/5 mx-auto" />
            ) : (
              <CardTitle
                className="text-base sm:text-lg font-semibold cursor-pointer hover:text-primary transition-colors truncate"
                onClick={() => {
                  setLocationInput(weatherData?.city || '');
                  setIsLocationModalOpen(true)
                }}
              >
                {weatherData?.city || 'Weather'}
              </CardTitle>
            )}
            {!loading && (
              <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setIsLocationModalOpen(true)}>
                  <Edit className="h-3 w-3" />
              </Button>
            )}
          </div>
          {loading ? (
             <Skeleton className="h-4 w-1/3 mx-auto mt-1" />
          ) : (
             <div className="text-xs text-muted-foreground">{weatherData?.condition}</div>
          )}
        </CardHeader>
        
        <CardContent className="flex-grow flex flex-col justify-center items-center p-2 sm:p-4">
             <div 
              className="mb-4 text-sm sm:text-base text-center cursor-pointer px-4"
              onClick={handleFetchQuote}
            >
              {quote && !isQuotePending ? (
                <>
                  <p>“{quote.quote}”</p>
                  <p className="text-xs text-muted-foreground mt-1">— {quote.author}</p>
                </>
              ) : (
                <div className="space-y-2">
                    <Skeleton className="h-4 w-5/6 mx-auto" />
                    <Skeleton className="h-3 w-1/3 mx-auto" />
                </div>
              )}
            </div>
            <div 
                className="text-6xl sm:text-7xl md:text-8xl font-bold font-headline tracking-tighter"
                style={{ textShadow: timeShadow }}
            >
                {time ? time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }) : <Skeleton className="w-64 h-20" />}
            </div>
            <div className="text-base sm:text-lg text-muted-foreground mt-2">
                {time ? time.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' }) : <Skeleton className="w-48 h-6 mt-2" />}
            </div>
        </CardContent>
        
         <CardContent className="flex-shrink-0 flex flex-col justify-end p-4 sm:p-6">
            {error && !loading && (
                <div className="flex flex-col items-center justify-center h-full gap-4 p-4">
                    <p className="text-destructive text-center">{error}</p>
                    <div className="flex gap-2">
                        <Button onClick={requestLocationAccess} variant="outline">
                            <LocateFixed className="mr-2" />
                            Retry
                        </Button>
                        <Button onClick={() => setIsLocationModalOpen(true)} variant="secondary">
                            <Edit className="mr-2" />
                            Set Manually
                        </Button>
                    </div>
                </div>
            )}
            {!error && weatherData && (
            <>
            <div className="flex items-end justify-between">
                <div className="flex items-start">
                    {loading ? <Skeleton className="w-24 h-24" /> : <span className="text-6xl sm:text-7xl font-bold font-headline">{weatherData?.temperature}</span> }
                    {!loading && <span className="text-xl sm:text-2xl mt-1">°C</span>}
                </div>
                {loading ? <Skeleton className="w-16 h-16 rounded-full" /> : weatherData?.icon && <Image src={`https://openweathermap.org/img/wn/${weatherData.icon}@2x.png`} width={64} height={64} alt={weatherData.condition} /> }
            </div>
            <div className="grid grid-cols-2 gap-x-4 text-sm sm:text-base mt-2">
                <div className="flex items-center justify-center gap-2">
                    <Droplets className="h-4 w-4 text-muted-foreground" />
                    {loading ? <Skeleton className="w-20 h-5" /> : <span>Humidity: {weatherData?.humidity}%</span>}
                </div>
                <div className="flex items-center justify-center gap-2">
                    <Wind className="h-4 w-4 text-muted-foreground" />
                    {loading ? <Skeleton className="w-24 h-5" /> : <span>Wind: {weatherData?.windSpeed} km/h</span>}
                </div>
            </div>
            </>
            )}
            {!error && !weatherData && loading && (
                 <>
                    <div className="flex items-end justify-between">
                        <div className="flex items-start">
                            <Skeleton className="w-24 h-24" />
                        </div>
                        <Skeleton className="w-16 h-16 rounded-full" />
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm mt-4">
                        <div className="flex items-center justify-center gap-2">
                            <Skeleton className="w-20 h-5" />
                        </div>
                        <div className="flex items-center justify-center gap-2">
                            <Skeleton className="w-24 h-5" />
                        </div>
                    </div>
                 </>
            )}
        </CardContent>
      </div>

       <Dialog open={isLocationModalOpen} onOpenChange={setIsLocationModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change Location</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleLocationSubmit} className="grid gap-4 py-4">
            <Input
              placeholder="Enter city name..."
              value={locationInput}
              onChange={(e) => setLocationInput(e.target.value)}
              className="col-span-3"
            />
             <Button type="submit" disabled={isPending}>
                {isPending ? 'Saving...' : 'Save Location'}
            </Button>
          </form>
           <DialogFooter>
             <DialogClose asChild>
                <Button variant="outline">Cancel</Button>
             </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
