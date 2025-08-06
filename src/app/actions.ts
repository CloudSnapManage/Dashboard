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

const OPENWEATHER_API_KEY = process.env.OPENWEATHER_API_KEY;

function processWeatherData(data: any) {
    if (!data || !data.main || !data.weather) {
        throw new Error('Invalid weather data received');
    }
    return {
        city: data.name,
        temperature: Math.round(data.main.temp),
        condition: data.weather[0]?.main || 'Clear',
        humidity: data.main.humidity,
        windSpeed: Math.round(data.wind.speed * 3.6), // m/s to km/h
        icon: data.weather[0]?.icon || '01d',
    };
}


export async function getWeatherDataByCoords(lat: number, lon: number) {
  if (!OPENWEATHER_API_KEY) {
    return { success: false, error: 'OpenWeather API key not found.' };
  }
  const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${OPENWEATHER_API_KEY}&units=metric`;

  try {
    const response = await fetch(url, { cache: 'no-store' });
    if (!response.ok) {
      const errorData = await response.json();
      console.error('OpenWeather API error:', errorData);
      return { success: false, error: `Weather data not available (${response.status})` };
    }
    const data = await response.json();
    return { success: true, data: processWeatherData(data) };
  } catch (error) {
    console.error('Error fetching weather data by coords:', error);
    return { success: false, error: 'Failed to fetch weather data.' };
  }
}

export async function getWeatherDataByCity(city: string) {
  if (!OPENWEATHER_API_KEY) {
    return { success: false, error: 'OpenWeather API key not found.' };
  }
  const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${OPENWEATHER_API_KEY}&units=metric`;

  try {
    const response = await fetch(url, { cache: 'no-store' });
     if (!response.ok) {
      const errorData = await response.json();
      if (response.status === 404) {
          return { success: false, error: `City not found: ${city}` };
      }
      console.error('OpenWeather API error:', errorData);
      return { success: false, error: `Weather data not available (${response.status})` };
    }
    const data = await response.json();
    return { success: true, data: processWeatherData(data) };
  } catch (error) {
    console.error('Error fetching weather data by city:', error);
    return { success: false, error: 'Failed to fetch weather data.' };
  }
}