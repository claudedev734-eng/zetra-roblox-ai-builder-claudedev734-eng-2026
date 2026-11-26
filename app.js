const API = 'https://api.open-meteo.com/v1/forecast';
const GEOCODING_API = 'https://geocoding-api.open-meteo.com/v1/search';
const DEFAULT_PLACE = { name: 'London', country: 'United Kingdom', latitude: 51.5072, longitude: -0.1276, timezone: 'Europe/London' };
const state = { unit: 'celsius', place: DEFAULT_PLACE, forecast: null };

const $ = (selector) => document.querySelector(selector);
const weather = (code, isDay = true) => {
  if (code === 0) return { text: 'Clear sky', icon: isDay ? '☀️' : '🌙' };
  if ([1, 2].includes(code)) return { text: code === 1 ? 'Mostly clear' : 'Partly cloudy', icon: isDay ? '🌤️' : '☁️' };
  if (code === 3) return { text: 'Overcast', icon: '☁️' };
  if ([45, 48].includes(code)) return { text: 'Foggy', icon: '🌫️' };
  if ([51, 53, 55, 56, 57].includes(code)) return { text: 'Drizzle', icon: '🌦️' };
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return { text: 'Rain showers', icon: '🌧️' };
  if ([71, 73, 75, 77, 85, 86].includes(code)) return { text: 'Snow', icon: '🌨️' };
  if ([95, 96, 99].includes(code)) return { text: 'Thunderstorms', icon: '⛈️' };
  return { text: 'Cloudy', icon: '☁️' };
};

function showStatus(message = '', kind = 'error') {
  const box = $('#status-message');
  box.textContent = message;
  box.className = message ? `status-message ${kind}` : 'status-message';
}

function placeName(place) {
  return [place.name, place.admin1 && place.admin1 !== place.name ? place.admin1 : '', place.country]
    .filter(Boolean).join(', ');
}

async function getForecast(place) {
  const fahrenheit = state.unit === 'fahrenheit';
  const params = new URLSearchParams({
    latitude: place.latitude,
    longitude: place.longitude,
    current: 'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m',
    hourly: 'temperature_2m,precipitation_probability,weather_code,is_day',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max',
    temperature_unit: fahrenheit ? 'fahrenheit' : 'celsius',
    wind_speed_unit: fahrenheit ? 'mph' : 'kmh',
    precipitation_unit: fahrenheit ? 'inch' : 'mm',
    timezone: 'auto',
    forecast_days: '7',
  });
  const response = await fetch(`${API}?${params}`);
  if (!response.ok) throw new Error('Weather data is temporarily unavailable. Please try again.');
  return response.json();
}

async function loadPlace(place) {
  showStatus('');
  $('#location-name').textContent = placeName(place);
  $('#current-condition').textContent = 'Getting the latest forecast…';
  try {
    state.place = place;
    state.forecast = await getForecast(place);
    render();
    $('#updated-at').textContent = `Updated ${new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(new Date())}`;
  } catch (error) {
    showStatus(error.message || 'Could not load weather. Check your connection and try again.');
    $('#current-condition').textContent = 'Forecast unavailable';
  }
}

function render() {
  const data = state.forecast;
  if (!data) return;
  const current = data.current;
  const unit = state.unit === 'fahrenheit' ? '°F' : '°C';
  const windUnit = state.unit === 'fahrenheit' ? 'mph' : 'km/h';
  const currentWeather = weather(current.weather_code, current.is_day === 1);
  $('#location-name').textContent = placeName(state.place);
  $('#current-temp').textContent = `${Math.round(current.temperature_2m)}°`;
  $('#current-icon').textContent = currentWeather.icon;
  $('#current-condition').textContent = currentWeather.text;
  $('#feels-like').textContent = `Feels like ${Math.round(current.apparent_temperature)}${unit}`;
  $('#humidity').textContent = `${current.relative_humidity_2m}%`;
  $('#wind-speed').textContent = `${Math.round(current.wind_speed_10m)} ${windUnit}`;
  $('#precipitation').textContent = `${Math.round(current.precipitation)} ${data.current_units.precipitation}`;

  const date = new Date(current.time);
  $('#current-date').textContent = new Intl.DateTimeFormat(undefined, {
    weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit',
    timeZone: data.timezone,
  }).format(date);
  $('#today-label').textContent = `WEATHER RIGHT NOW · ${data.timezone.replaceAll('_', ' ').toUpperCase()}`;

  const hourIndex = Math.max(0, data.hourly.time.findIndex((time) => time >= current.time));
  const hours = data.hourly.time.slice(hourIndex, hourIndex + 24);
  $('#hourly-list').innerHTML = hours.map((time, offset) => {
    const index = hourIndex + offset;
    const details = weather(data.hourly.weather_code[index], data.hourly.is_day[index] === 1);
    const label = offset === 0 ? 'Now' : new Intl.DateTimeFormat(undefined, { hour: 'numeric', timeZone: data.timezone }).format(new Date(time));
    return `<article class="hour-item"><span class="hour-time">${label}</span><span class="hour-icon" aria-label="${details.text}">${details.icon}</span><strong>${Math.round(data.hourly.temperature_2m[index])}°</strong><span class="hour-rain">${data.hourly.precipitation_probability[index] ?? 0}% rain</span></article>`;
  }).join('');

  $('#week-list').innerHTML = data.daily.time.map((day, index) => {
    const details = weather(data.daily.weather_code[index]);
    const label = index === 0 ? 'Today' : new Intl.DateTimeFormat(undefined, { weekday: 'short', timeZone: data.timezone }).format(new Date(`${day}T12:00:00`));
    return `<article class="day-item"><span class="day-name">${label}</span><span class="day-icon" aria-label="${details.text}">${details.icon}</span><span class="day-condition">${details.text}</span><div class="temp-range"><span class="temp-low">${Math.round(data.daily.temperature_2m_min[index])}°</span><span class="range-track"><i style="left:${rangePosition(data.daily.temperature_2m_min[index], data.daily.temperature_2m_max[index], data.daily.temperature_2m_min)}%;width:${rangeWidth(data.daily.temperature_2m_min[index], data.daily.temperature_2m_max[index])}%"></i></span><strong>${Math.round(data.daily.temperature_2m_max[index])}°</strong></div><span class="day-rain">${data.daily.precipitation_probability_max[index] ?? 0}%</span></article>`;
  }).join('');
}

function rangePosition(low, high, min) {
  const all = state.forecast.daily;
  const minAll = Math.min(...all.temperature_2m_min);
  const maxAll = Math.max(...all.temperature_2m_max);
  return maxAll === minAll ? 0 : ((low - minAll) / (maxAll - minAll)) * 100;
}
function rangeWidth(low, high) {
  const all = state.forecast.daily;
  const minAll = Math.min(...all.temperature_2m_min);
  const maxAll = Math.max(...all.temperature_2m_max);
  return maxAll === minAll ? 100 : Math.max(8, ((high - low) / (maxAll - minAll)) * 100);
}

$('#search-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const query = $('#city-search').value.trim();
  if (!query) return;
  const button = $('.search-button');
  button.disabled = true;
  button.textContent = 'Searching…';
  try {
    const response = await fetch(`${GEOCODING_API}?name=${encodeURIComponent(query)}&count=1&language=en&format=json`);
    if (!response.ok) throw new Error('City search is temporarily unavailable.');
    const result = await response.json();
    if (!result.results?.length) throw new Error(`No results found for “${query}”. Try another city.`);
    await loadPlace(result.results[0]);
  } catch (error) {
    showStatus(error.message || 'Could not search for that city.');
  } finally {
    button.disabled = false;
    button.textContent = 'Search';
  }
});

$('#location-button').addEventListener('click', () => {
  if (!navigator.geolocation) {
    showStatus('Location is not supported by this browser.');
    return;
  }
  showStatus('Finding your location…', 'info');
  navigator.geolocation.getCurrentPosition(
    ({ coords }) => loadPlace({ name: 'Your location', latitude: coords.latitude, longitude: coords.longitude, timezone: 'auto' }),
    () => showStatus('Could not access your location. Check your browser permissions or search for a city.'),
    { timeout: 10000 },
  );
});

document.querySelectorAll('.unit-button').forEach((button) => {
  button.addEventListener('click', async () => {
    if (state.unit === button.dataset.unit) return;
    state.unit = button.dataset.unit;
    document.querySelectorAll('.unit-button').forEach((item) => {
      const active = item === button;
      item.classList.toggle('active', active);
      item.setAttribute('aria-pressed', String(active));
    });
    if (state.forecast) await loadPlace(state.place);
  });
});

loadPlace(DEFAULT_PLACE);
