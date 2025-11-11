import { useEffect, useMemo, useState } from 'react'
import { useGeolocation } from './hooks/useGeolocation.js'
import { fetchCurrentWeatherByCoords } from './services/weatherApi.js'
import { generateWeatherTip } from './services/gemini.js'

export default function App() {
	const { coords, error: geoError, loading: locating } = useGeolocation()
	const [weather, setWeather] = useState(null)
	const [loadingWeather, setLoadingWeather] = useState(false)
	const [tip, setTip] = useState('')
	const [loadingTip, setLoadingTip] = useState(false)
	const [error, setError] = useState('')

	const locationLabel = useMemo(() => {
		if (!weather?.location) return ''
		const { name, region, country } = weather.location
		return [name, region || country].filter(Boolean).join(', ')
	}, [weather])

	useEffect(() => {
		if (!coords) return
		let cancelled = false
		async function run() {
			try {
				setError('')
				setLoadingWeather(true)
				const data = await fetchCurrentWeatherByCoords(coords.lat, coords.lon)
				if (cancelled) return
				setWeather(data)
			} catch (e) {
				setError(e.message || 'Failed to load weather')
			} finally {
				setLoadingWeather(false)
			}
		}
		run()
		return () => { cancelled = true }
	}, [coords])

	async function askGemini() {
		if (!weather) return
		try {
			setLoadingTip(true)
			const text = await generateWeatherTip(weather)
			setTip(text)
		} catch (e) {
			setTip('')
			setError(e.message || 'Gemini failed')
		} finally {
			setLoadingTip(false)
		}
	}

	const temp = weather?.current?.temp_c
	const feels = weather?.current?.feelslike_c
	const cond = weather?.current?.condition?.text
	const wind = weather?.current?.wind_kph
	const hum = weather?.current?.humidity
	const icon = weather?.current?.condition?.icon

	return (
		<div className="wrap">
			<div className="card">
				<div className="row" style={{ justifyContent: 'space-between' }}>
					<div>
						<p className="title">Simple Weather</p>
						<p className="muted">Your local forecast and a quick tip</p>
					</div>
					<button className="btn" onClick={askGemini} disabled={!weather || loadingTip}>
						{loadingTip ? 'Thinking…' : 'Get Tip'}
					</button>
				</div>

				<div className="grid">
					<div className="box">
						{locating && <div className="muted">Getting your location…</div>}
						{geoError && <div className="muted">Location error: {geoError}</div>}
						{loadingWeather && <div className="muted">Loading weather…</div>}
						{error && !loadingWeather && <div className="muted">Error: {error}</div>}

						{weather && !loadingWeather && (
							<div>
								<div className="row" style={{ justifyContent: 'space-between' }}>
									<div>
										<div className="big">
											{Math.round(temp)}<span className="unit">°C</span>
										</div>
										<div className="desc">{cond}</div>
										<div className="muted">{locationLabel}</div>
									</div>
									{icon && (
										<img src={icon} alt={cond} width="72" height="72" />
									)}
								</div>
								<div className="row" style={{ marginTop: 12 }}>
									<div className="box" style={{ flex: 1 }}>
										<div className="muted">Feels like</div>
										<div>{Math.round(feels)} °C</div>
									</div>
									<div className="box" style={{ flex: 1 }}>
										<div className="muted">Wind</div>
										<div>{Math.round(wind)} kph</div>
									</div>
									<div className="box" style={{ flex: 1 }}>
										<div className="muted">Humidity</div>
										<div>{hum} %</div>
									</div>
								</div>
							</div>
						)}
					</div>
					<div className="box">
						<div className="muted" style={{ marginBottom: 6 }}>Tip</div>
						<div className="tip">{tip || 'Press "Get Tip" for a quick suggestion.'}</div>
					</div>
				</div>

				<div className="footer">
					Uses OpenWeather API and Gemini. No data is stored.
				</div>
			</div>
		</div>
	)
}


