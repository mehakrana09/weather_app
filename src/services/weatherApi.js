function invariant(condition, message) {
	if (!condition) throw new Error(message)
}

export async function fetchCurrentWeatherByCoords(lat, lon) {
	const base = import.meta.env.VITE_OPENWEATHER_API_BASE
	invariant(base, 'Missing VITE_OPENWEATHER_API_BASE')
	const key = import.meta.env.VITE_OPENWEATHER_API_KEY
	invariant(key, 'Missing VITE_OPENWEATHER_API_KEY')
	
	// Use metric units to align with °C
	const url = `${base}/weather?lat=${lat}&lon=${lon}&units=metric&appid=${encodeURIComponent(key)}`
	const res = await fetch(url)
	if (!res.ok) throw new Error(`OpenWeather error: ${res.status}`)
	
	const d = await res.json()
	const weather0 = Array.isArray(d?.weather) ? d.weather[0] : null
	const iconCode = weather0?.icon
	const iconUrl = iconCode ? `https://openweathermap.org/img/wn/${iconCode}@2x.png` : undefined
	
	// Convert wind m/s -> kph
	const windKph = typeof d?.wind?.speed === 'number' ? Math.round(d.wind.speed * 3.6 * 10) / 10 : undefined
	
	return {
		location: {
			name: d?.name,
			region: '',
			country: d?.sys?.country
		},
		current: {
			temp_c: d?.main?.temp,
			feelslike_c: d?.main?.feels_like,
			wind_kph: windKph,
			humidity: d?.main?.humidity,
			condition: {
				text: weather0?.description,
				icon: iconUrl
			}
		}
	}
}


