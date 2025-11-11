import { useEffect, useState } from 'react'

export function useGeolocation() {
	const [coords, setCoords] = useState(null)
	const [error, setError] = useState(null)
	const [loading, setLoading] = useState(false)

	useEffect(() => {
		if (!('geolocation' in navigator)) {
			setError('Geolocation not supported')
			return
		}
		setLoading(true)
		navigator.geolocation.getCurrentPosition(
			(pos) => {
				setCoords({ lat: pos.coords.latitude, lon: pos.coords.longitude })
				setLoading(false)
			},
			(err) => {
				setError(err.message || 'Failed to get location')
				setLoading(false)
			},
			{ enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
		)
	}, [])

	return { coords, error, loading }
}


