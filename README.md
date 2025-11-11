## Simple Weather (React + Vite)

Small client-only app that:
- Uses browser geolocation to get your approximate location
- Fetches current conditions from OpenWeather API
- Asks Gemini for a short helpful tip

### Setup
1) In `weather-simple/`, create a `.env` file with:

```
VITE_OPENWEATHER_API_BASE=https://api.openweathermap.org/data/2.5
VITE_OPENWEATHER_API_KEY=your_openweather_key_here
VITE_GEMINI_API_KEY=your_gemini_api_key_here
VITE_GEMINI_MODEL=gemini-2.5-flash
```

2) Install and run:
```
npm install
npm run dev
```

Open the printed local URL in your browser (e.g., `http://localhost:5173`).

### Notes
- OpenWeather API base is `VITE_OPENWEATHER_API_BASE` (uses `/weather?units=metric`)
- Get your OpenWeather API key from [openweathermap.org](https://openweathermap.org/api)
- Gemini model is `VITE_GEMINI_MODEL` (used by `@google/generative-ai`). Example: `gemini-2.5-flash`
- No data is stored; everything runs in the browser


