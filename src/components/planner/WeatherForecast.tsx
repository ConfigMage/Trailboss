import type { ReactNode } from 'react';
import { Sun, Cloud, CloudRain, CloudSnow, CloudLightning, CloudFog, CloudDrizzle, Snowflake } from 'lucide-react';
import type { WeatherData } from '../../types';
import { getWeatherDescription, getBestHikingDay } from '../../lib/api/weather';

interface WeatherForecastProps {
  weather: WeatherData;
}

function WeatherIcon({ code, className = '' }: { code: number; className?: string }) {
  const iconClass = `w-8 h-8 ${className}`;
  const { icon } = getWeatherDescription(code);

  const icons: Record<string, ReactNode> = {
    'sun': <Sun className={`${iconClass} text-yellow-500`} />,
    'cloud': <Cloud className={`${iconClass} text-gray-400`} />,
    'cloud-sun': <Sun className={`${iconClass} text-yellow-400`} />,
    'cloud-rain': <CloudRain className={`${iconClass} text-blue-500`} />,
    'cloud-drizzle': <CloudDrizzle className={`${iconClass} text-blue-400`} />,
    'cloud-fog': <CloudFog className={`${iconClass} text-gray-400`} />,
    'cloud-hail': <CloudSnow className={`${iconClass} text-blue-300`} />,
    'snowflake': <Snowflake className={`${iconClass} text-blue-200`} />,
    'cloud-lightning': <CloudLightning className={`${iconClass} text-yellow-600`} />,
  };

  return icons[icon] || <Cloud className={iconClass} />;
}

function formatDate(dateStr: string): { day: string; date: string } {
  const date = new Date(dateStr);
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return {
    day: days[date.getDay()],
    date: `${date.getMonth() + 1}/${date.getDate()}`,
  };
}

export function WeatherForecast({ weather }: WeatherForecastProps) {
  const { daily } = weather;
  const bestDay = getBestHikingDay(weather);

  return (
    <div className="bg-white rounded-lg p-4">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-sm font-medium text-gray-700">7-Day Forecast</h4>
        {bestDay && (
          <div className="text-xs text-forest bg-green-50 px-2 py-1 rounded-full">
            Best: {formatDate(bestDay.day).day} - {bestDay.reason}
          </div>
        )}
      </div>

      <div className="grid grid-cols-7 gap-2">
        {daily.time.map((date, i) => {
          const { day, date: dateStr } = formatDate(date);
          const isBestDay = bestDay?.day === date;

          return (
            <div
              key={date}
              className={`flex flex-col items-center p-2 rounded-lg transition-colors ${
                isBestDay
                  ? 'bg-green-50 ring-2 ring-forest'
                  : 'bg-gray-50 hover:bg-gray-100'
              }`}
            >
              <span className="text-xs font-medium text-gray-600">{day}</span>
              <span className="text-[10px] text-gray-400">{dateStr}</span>
              <WeatherIcon code={daily.weathercode[i]} className="my-2" />
              <div className="text-xs">
                <span className="font-medium text-gray-900">
                  {Math.round(daily.temperature_2m_max[i])}°
                </span>
                <span className="text-gray-400 mx-0.5">/</span>
                <span className="text-gray-500">
                  {Math.round(daily.temperature_2m_min[i])}°
                </span>
              </div>
              {daily.precipitation_probability_max[i] > 20 && (
                <div className="flex items-center gap-0.5 mt-1">
                  <CloudRain className="w-3 h-3 text-blue-400" />
                  <span className="text-[10px] text-blue-500">
                    {daily.precipitation_probability_max[i]}%
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
