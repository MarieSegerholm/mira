// External API integrations for Core Coaching Layer v1.0
// Implements free data sources for contextual coaching

interface SolarWindow {
  start: string; // ISO time
  end: string;   // ISO time
}

interface WeatherHint {
  indoor: boolean;
  reason: string;
}

interface QuietPlace {
  name: string;
  type: string;
  lat: number;
  lon: number;
}

interface MorningContext {
  date: string;
  solar_peak_window: SolarWindow;
  is_holiday: boolean;
  weather_hint: WeatherHint;
}

// Cache durations in milliseconds
const CACHE_DURATIONS = {
  SOLAR: 6 * 60 * 60 * 1000,     // 6 hours
  WEATHER: 3 * 60 * 60 * 1000,   // 3 hours  
  HOLIDAYS: 24 * 60 * 60 * 1000, // 24 hours
  PLACES: 3 * 60 * 60 * 1000,    // 3 hours
};

// Simple in-memory cache
const cache = new Map<string, { data: any; expires: number }>();

function getCached<T>(key: string): T | null {
  const cached = cache.get(key);
  if (cached && cached.expires > Date.now()) {
    return cached.data;
  }
  cache.delete(key);
  return null;
}

function setCache<T>(key: string, data: T, duration: number): void {
  cache.set(key, {
    data,
    expires: Date.now() + duration
  });
}

// SMHI Weather API (Swedish Meteorological and Hydrological Institute)
async function getWeatherHint(lat: number = 59.3293, lon: number = 18.0686): Promise<WeatherHint> {
  const cacheKey = `weather_${lat}_${lon}`;
  const cached = getCached<WeatherHint>(cacheKey);
  if (cached) return cached;

  try {
    // SMHI's open API for weather forecasts
    const response = await fetch(
      `https://opendata-download-metfcst.smhi.se/api/category/pmp3g/version/2/geotype/point/lon/${lon}/lat/${lat}/data.json`,
      {
        headers: {
          'User-Agent': 'Mira-ADHD-Coach/1.0 (educational research)',
        },
        signal: AbortSignal.timeout(5000), // 5 second timeout
      }
    );

    if (!response.ok) {
      throw new Error(`SMHI API error: ${response.status}`);
    }

    const data = await response.json();
    
    // Get current hour forecast
    const now = new Date();
    const currentForecast = data.timeSeries?.find((entry: any) => {
      const forecastTime = new Date(entry.validTime);
      return Math.abs(forecastTime.getTime() - now.getTime()) < 2 * 60 * 60 * 1000; // Within 2 hours
    });

    let hint: WeatherHint = { indoor: false, reason: "Bra väder för utomhusaktiviteter" };

    if (currentForecast) {
      const params = currentForecast.parameters;
      
      // Check temperature (t parameter)
      const temp = params.find((p: any) => p.name === 't')?.values?.[0];
      // Check precipitation (pcat parameter: 0=none, 1=snow, 2=snow/rain, 3=rain, 4=drizzle, 5=freezing rain, 6=freezing drizzle)
      const precip = params.find((p: any) => p.name === 'pcat')?.values?.[0];
      // Check wind speed (ws parameter)
      const windSpeed = params.find((p: any) => p.name === 'ws')?.values?.[0];

      // Swedish weather logic for ADHD-friendly recommendations
      if (temp !== undefined && temp < -10) {
        hint = { indoor: true, reason: "Mycket kallt - bättre med inomhusaktiviteter" };
      } else if (temp !== undefined && temp > 25) {
        hint = { indoor: true, reason: "Varmt väder - ta det lugnt inomhus" };
      } else if (precip && precip >= 3) { // Rain or worse
        hint = { indoor: true, reason: "Regn - mysigt att vara inne" };
      } else if (windSpeed && windSpeed > 10) {
        hint = { indoor: true, reason: "Blåsigt - lugnare inomhus" };
      } else {
        hint = { indoor: false, reason: "Skönt väder för en promenad" };
      }
    }

    setCache(cacheKey, hint, CACHE_DURATIONS.WEATHER);
    return hint;

  } catch (error) {
    console.error('Weather API error:', error);
    // Fallback response
    return { indoor: false, reason: "Prova att gå ut lite" };
  }
}

// Solar data (sunrise/sunset) using simple astronomical calculations
function getSolarData(date: Date, lat: number = 59.3293, lon: number = 18.0686): SolarWindow {
  const cacheKey = `solar_${date.toDateString()}_${lat}_${lon}`;
  const cached = getCached<SolarWindow>(cacheKey);
  if (cached) return cached;

  // Simple sunrise/sunset calculation for Stockholm area
  // This is a simplified version - for production, consider using a proper astronomy library
  
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  
  // Day of year
  const dayOfYear = Math.floor((Date.UTC(year, month - 1, day) - Date.UTC(year, 0, 0)) / 24 / 60 / 60 / 1000);
  
  // Simplified solar equation for Stockholm latitude
  const solarNoon = 12; // Approximate solar noon
  const latRad = lat * Math.PI / 180;
  
  // Solar declination angle
  const declination = 23.45 * Math.sin(2 * Math.PI * (284 + dayOfYear) / 365) * Math.PI / 180;
  
  // Hour angle
  const hourAngle = Math.acos(-Math.tan(latRad) * Math.tan(declination));
  const sunriseHour = solarNoon - (hourAngle * 12 / Math.PI);
  const sunsetHour = solarNoon + (hourAngle * 12 / Math.PI);
  
  // Peak light window (around solar noon ± 2 hours for ADHD benefits)
  const peakStart = Math.max(sunriseHour + 1, solarNoon - 2);
  const peakEnd = Math.min(sunsetHour - 1, solarNoon + 2);
  
  const formatTime = (hour: number) => {
    const h = Math.floor(hour);
    const m = Math.floor((hour - h) * 60);
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
  };
  
  const window: SolarWindow = {
    start: formatTime(peakStart),
    end: formatTime(peakEnd)
  };
  
  setCache(cacheKey, window, CACHE_DURATIONS.SOLAR);
  return window;
}

// Swedish public holidays
function isSwedishHoliday(date: Date): boolean {
  const cacheKey = `holiday_${date.toDateString()}`;
  const cached = getCached<boolean>(cacheKey);
  if (cached !== null) return cached;

  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  
  // Fixed Swedish holidays
  const fixedHolidays = [
    [1, 1],   // Nyårsdagen
    [1, 6],   // Trettondedag jul
    [5, 1],   // Första maj
    [6, 6],   // Nationaldagen
    [12, 24], // Julafton
    [12, 25], // Juldagen
    [12, 26], // Annandag jul
    [12, 31], // Nyårsafton
  ];
  
  let isHoliday = fixedHolidays.some(([m, d]) => month === m && day === d);
  
  // Easter-related holidays (simplified calculation)
  if (!isHoliday) {
    const easter = getEasterDate(year);
    const easterTime = easter.getTime();
    const currentTime = date.getTime();
    const dayMs = 24 * 60 * 60 * 1000;
    
    // Easter-related holidays
    const easterRelated = [
      -3,  // Skärtorsdag
      -2,  // Långfredag
      -1,  // Påskafton
      0,   // Påskdagen
      1,   // Annandag påsk
      39,  // Kristi himmelfärds dag
      49,  // Pingst
      50,  // Annandag pingst
    ];
    
    isHoliday = easterRelated.some(offset => {
      return Math.abs(currentTime - (easterTime + offset * dayMs)) < dayMs / 2;
    });
  }
  
  setCache(cacheKey, isHoliday, CACHE_DURATIONS.HOLIDAYS);
  return isHoliday;
}

// Simplified Easter calculation
function getEasterDate(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  
  return new Date(year, month - 1, day);
}

// OpenStreetMap/Overpass API for quiet places
async function getQuietPlaces(lat: number, lon: number, radius: number = 1000): Promise<QuietPlace[]> {
  const cacheKey = `places_${lat}_${lon}_${radius}`;
  const cached = getCached<QuietPlace[]>(cacheKey);
  if (cached) return cached;

  try {
    // Overpass API query for quiet places like libraries, parks, gardens
    const query = `
      [out:json][timeout:10];
      (
        nwr["amenity"="library"](around:${radius},${lat},${lon});
        nwr["leisure"~"park|garden|nature_reserve"](around:${radius},${lat},${lon});
        nwr["amenity"="place_of_worship"](around:${radius},${lat},${lon});
        nwr["tourism"="museum"](around:${radius},${lat},${lon});
        nwr["amenity"="cafe"]["noise"!="loud"](around:${radius},${lat},${lon});
      );
      out center meta;
    `;

    const response = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      body: query,
      headers: {
        'Content-Type': 'text/plain',
        'User-Agent': 'Mira-ADHD-Coach/1.0 (educational research)',
      },
      signal: AbortSignal.timeout(10000), // 10 second timeout
    });

    if (!response.ok) {
      throw new Error(`Overpass API error: ${response.status}`);
    }

    const data = await response.json();
    
    const places: QuietPlace[] = data.elements
      .filter((element: any) => element.tags?.name) // Only places with names
      .slice(0, 5) // Limit to 5 places
      .map((element: any) => {
        // Get coordinates
        let placeLat = element.lat;
        let placeLon = element.lon;
        
        // For ways/relations, use center coordinates
        if (element.center) {
          placeLat = element.center.lat;
          placeLon = element.center.lon;
        }
        
        // Determine place type for ADHD-friendly categorization
        let placeType = 'place';
        if (element.tags.amenity === 'library') placeType = 'bibliotek';
        else if (element.tags.leisure === 'park') placeType = 'park';
        else if (element.tags.leisure === 'garden') placeType = 'trädgård';
        else if (element.tags.amenity === 'place_of_worship') placeType = 'kyrka';
        else if (element.tags.tourism === 'museum') placeType = 'museum';
        else if (element.tags.amenity === 'cafe') placeType = 'lugnt café';
        
        return {
          name: element.tags.name,
          type: placeType,
          lat: placeLat,
          lon: placeLon,
        };
      });

    setCache(cacheKey, places, CACHE_DURATIONS.PLACES);
    return places;

  } catch (error) {
    console.error('Places API error:', error);
    // Fallback quiet places for Stockholm
    return [
      { name: "Stadsbiblioteket", type: "bibliotek", lat: 59.3431, lon: 18.0579 },
      { name: "Kungsträdgården", type: "park", lat: 59.3312, lon: 18.0631 },
    ];
  }
}

// Main context function for morning coaching
export async function getMorningContext(lat?: number, lon?: number): Promise<MorningContext> {
  const today = new Date();
  const defaultLat = 59.3293; // Stockholm
  const defaultLon = 18.0686;
  
  const [solarWindow, weatherHint, isHoliday] = await Promise.allSettled([
    Promise.resolve(getSolarData(today, lat || defaultLat, lon || defaultLon)),
    getWeatherHint(lat || defaultLat, lon || defaultLon),
    Promise.resolve(isSwedishHoliday(today)),
  ]);

  return {
    date: today.toISOString().split('T')[0],
    solar_peak_window: solarWindow.status === 'fulfilled' ? solarWindow.value : { start: "10:00", end: "14:00" },
    is_holiday: isHoliday.status === 'fulfilled' ? isHoliday.value : false,
    weather_hint: weatherHint.status === 'fulfilled' ? weatherHint.value : { indoor: false, reason: "Prova att gå ut lite" },
  };
}

// Export individual functions for API endpoints
export { getQuietPlaces, isSwedishHoliday, getSolarData, getWeatherHint };