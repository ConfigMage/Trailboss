import type { GearItem, Trail, WeatherData } from '../types';

// The Ten Essentials - always included
const TEN_ESSENTIALS: Omit<GearItem, 'id' | 'packed'>[] = [
  { name: 'Navigation (map & compass)', category: 'essentials' },
  { name: 'Headlamp with extra batteries', category: 'essentials' },
  { name: 'Sun protection (sunscreen, sunglasses, hat)', category: 'essentials' },
  { name: 'First aid kit', category: 'essentials' },
  { name: 'Knife or multi-tool', category: 'essentials' },
  { name: 'Fire starter & matches', category: 'essentials' },
  { name: 'Emergency shelter (space blanket)', category: 'essentials' },
  { name: 'Extra food', category: 'essentials' },
  { name: 'Extra water & treatment', category: 'essentials' },
  { name: 'Extra clothing layers', category: 'essentials' },
];

const WEATHER_GEAR: Record<string, Omit<GearItem, 'id' | 'packed'>[]> = {
  rain: [
    { name: 'Rain jacket', category: 'clothing', required_conditions: ['rain'] },
    { name: 'Rain pants', category: 'clothing', required_conditions: ['rain'] },
    { name: 'Pack cover', category: 'comfort', required_conditions: ['rain'] },
    { name: 'Extra dry socks', category: 'clothing', required_conditions: ['rain'] },
  ],
  snow: [
    { name: 'Insulated jacket', category: 'clothing', required_conditions: ['snow'] },
    { name: 'Warm hat & gloves', category: 'clothing', required_conditions: ['snow'] },
    { name: 'Gaiters', category: 'clothing', required_conditions: ['snow'] },
    { name: 'Microspikes or traction devices', category: 'safety', required_conditions: ['snow'] },
    { name: 'Trekking poles', category: 'comfort', required_conditions: ['snow'] },
  ],
  hot: [
    { name: 'Wide-brim sun hat', category: 'clothing', required_conditions: ['hot'] },
    { name: 'Electrolyte tablets', category: 'food', required_conditions: ['hot'] },
    { name: 'Extra water (2+ liters)', category: 'essentials', required_conditions: ['hot'] },
    { name: 'Cooling towel', category: 'comfort', required_conditions: ['hot'] },
  ],
  cold: [
    { name: 'Insulated jacket', category: 'clothing', required_conditions: ['cold'] },
    { name: 'Warm base layers', category: 'clothing', required_conditions: ['cold'] },
    { name: 'Warm hat & gloves', category: 'clothing', required_conditions: ['cold'] },
    { name: 'Hand warmers', category: 'comfort', required_conditions: ['cold'] },
  ],
};

const DIFFICULTY_GEAR: Record<string, Omit<GearItem, 'id' | 'packed'>[]> = {
  hard: [
    { name: 'Trekking poles', category: 'comfort' },
    { name: 'Ankle-supportive boots', category: 'clothing' },
  ],
  expert: [
    { name: 'Trekking poles', category: 'comfort' },
    { name: 'Ankle-supportive boots', category: 'clothing' },
    { name: 'Helmet (if scrambling)', category: 'safety' },
    { name: 'Gloves for scrambling', category: 'safety' },
  ],
};

const COMFORT_ITEMS: Omit<GearItem, 'id' | 'packed'>[] = [
  { name: 'Snacks & lunch', category: 'food' },
  { name: 'Insect repellent', category: 'comfort' },
  { name: 'Camera', category: 'comfort' },
  { name: 'Sit pad', category: 'comfort' },
  { name: 'Lip balm with SPF', category: 'comfort' },
];

function generateId(): string {
  return Math.random().toString(36).substring(2, 11);
}

function getWeatherConditions(weather: WeatherData | undefined): string[] {
  if (!weather) return [];

  const conditions: string[] = [];
  const today = weather.daily;

  if (!today || today.time.length === 0) return conditions;

  // Check tomorrow's forecast (index 1) or today if only today available
  const forecastIndex = today.time.length > 1 ? 1 : 0;

  const maxTemp = today.temperature_2m_max[forecastIndex];
  const minTemp = today.temperature_2m_min[forecastIndex];
  const precipProb = today.precipitation_probability_max[forecastIndex];
  const weatherCode = today.weathercode[forecastIndex];

  // Temperature conditions
  if (maxTemp > 85) conditions.push('hot');
  if (minTemp < 40) conditions.push('cold');

  // Precipitation conditions
  if (precipProb > 40 || (weatherCode >= 51 && weatherCode <= 82)) {
    conditions.push('rain');
  }

  // Snow conditions
  if (weatherCode >= 71 && weatherCode <= 86) {
    conditions.push('snow');
  }

  return conditions;
}

export function generateGearChecklist(
  trail: Trail,
  weather?: WeatherData,
  isOvernight: boolean = false
): GearItem[] {
  const items: GearItem[] = [];
  const addedNames = new Set<string>();

  // Add function that prevents duplicates
  const addItem = (item: Omit<GearItem, 'id' | 'packed'>) => {
    if (!addedNames.has(item.name)) {
      addedNames.add(item.name);
      items.push({
        ...item,
        id: generateId(),
        packed: false,
      });
    }
  };

  // Always include the Ten Essentials
  TEN_ESSENTIALS.forEach(addItem);

  // Add weather-specific gear
  const conditions = getWeatherConditions(weather);
  conditions.forEach(condition => {
    WEATHER_GEAR[condition]?.forEach(addItem);
  });

  // Add difficulty-specific gear
  if (trail.difficulty === 'hard' || trail.difficulty === 'expert') {
    DIFFICULTY_GEAR[trail.difficulty]?.forEach(addItem);
  }

  // Add comfort items
  COMFORT_ITEMS.forEach(addItem);

  // Add overnight gear if applicable
  if (isOvernight) {
    const overnightGear: Omit<GearItem, 'id' | 'packed'>[] = [
      { name: 'Tent or shelter', category: 'essentials' },
      { name: 'Sleeping bag', category: 'essentials' },
      { name: 'Sleeping pad', category: 'comfort' },
      { name: 'Camp stove & fuel', category: 'food' },
      { name: 'Cookware', category: 'food' },
      { name: 'Bear canister or hang bag', category: 'safety' },
      { name: 'Toiletries & trowel', category: 'comfort' },
    ];
    overnightGear.forEach(addItem);
  }

  // Add trekking poles for high elevation gain
  if (trail.elevation_gain_ft > 2000) {
    addItem({ name: 'Trekking poles', category: 'comfort' });
  }

  // Add gaiters for potentially muddy trails
  if (conditions.includes('rain') || trail.surface.includes('muddy')) {
    addItem({ name: 'Gaiters', category: 'clothing' });
  }

  return items;
}

export function getPackedCount(items: GearItem[]): { packed: number; total: number } {
  return {
    packed: items.filter(i => i.packed).length,
    total: items.length,
  };
}
