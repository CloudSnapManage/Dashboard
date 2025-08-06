'use server';

import { getDailyQuote } from '@/ai/flows/daily-quote';

export async function fetchDailyQuote(topic: string) {
  try {
    const result = await getDailyQuote({ topic });
    return { success: true, data: result };
  } catch (error) {
    console.error('Error fetching daily quote:', error);
    return { success: false, error: 'Failed to fetch quote.' };
  }
}

export async function getWeatherData(lat: number, lon: number) {
  const apiKey = process.env.OPENWEATHER_API_KEY;
  if (!apiKey) {
    return { success: false, error: 'OpenWeather API key not found.' };
  }
  const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;

  try {
    const response = await fetch(url);
    if (!response.ok) {
      const errorData = await response.json();
      console.error('OpenWeather API error:', errorData);
      return { success: false, error: `Weather data not available (${response.status})` };
    }
    const data = await response.json();
    const weatherData = {
        city: data.name,
        temperature: Math.round(data.main.temp),
        condition: data.weather[0]?.main || 'Clear',
        humidity: data.main.humidity,
        windSpeed: Math.round(data.wind.speed * 3.6), // m/s to km/h
        icon: data.weather[0]?.icon || '01d',
    };
    return { success: true, data: weatherData };
  } catch (error) {
    console.error('Error fetching weather data:', error);
    return { success: false, error: 'Failed to fetch weather data.' };
  }
}
