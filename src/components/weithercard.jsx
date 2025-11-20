import React, { useState, useEffect } from "react";
import { Cloud, Sun, CloudRain, MapPin, Search, Droplets, Wind, CloudDrizzle } from "lucide-react";

const RightWaithersec = () => {
  const [location, setLocation] = useState("Dhaka");
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [inputValue, setInputValue] = useState("");
  const [error, setError] = useState(null);

  const API_KEY = import.meta.env.VITE_WEATHER_API_KEY || "3f148f54aa41d0e2d061e03beeefe740";

  const getWeatherIcon = (description, size = 64) => {
    const desc = (description || "").toLowerCase();
    if (desc.includes("clear") || desc.includes("sunny")) {
      return <Sun size={size} className="text-amber-400" />;
    } else if (desc.includes("rain")) {
      return <CloudRain size={size} className="text-blue-500" />;
    } else if (desc.includes("cloud")) {
      return <Cloud size={size} className="text-slate-400" />;
    }
    return <Sun size={size} className="text-amber-400" />;
  };

  const fetchWeather = async (city) => {
    if (!API_KEY) {
      console.warn("VITE_WEATHER_API_KEY is missing. Using demo data.");
      setError("Weather API key not found — showing demo data.");
      setDemoData();
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const resCurrent = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
          city
        )}&units=metric&appid=${API_KEY}`
      );

      if (!resCurrent.ok) {
        throw new Error("Location not found");
      }

      const current = await resCurrent.json();

      const resForecast = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(
          city
        )}&units=metric&appid=${API_KEY}`
      );

      if (!resForecast.ok) {
        const forecast = null;
        processWeather(current, forecast);
        setError("Forecast not available for this location.");
        return;
      }

      const forecast = await resForecast.json();
      processWeather(current, forecast);
    } catch (err) {
      console.error("Weather fetch error:", err);
      setError(String(err.message || err));
      setDemoData();
    } finally {
      setLoading(false);
    }
  };

  const processWeather = (current, forecast) => {
    const today = new Date();
    const hourlySource = forecast?.list ?? [];
    const hourly = (hourlySource.length
      ? hourlySource.slice(0, 8)
      : [current]
    ).map((item) => ({
      time: new Date(item.dt * 1000).getHours(),
      temp: Math.round(item.main.temp),
    }));

    const daily = [];
    for (let i = 1; i <= 5; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() + i);

      let match = null;
      if (forecast?.list) {
        match = forecast.list.find((item) => {
          const d = new Date(item.dt * 1000);
          return d.getDate() === date.getDate();
        });
      }

      daily.push({
        day: date.toLocaleDateString("en-US", { weekday: "long" }),
        date: date.toLocaleDateString("en-US", {
          month: "short",
          day: "2-digit",
          year: "numeric",
        }),
        temp: match ? Math.round(match.main.temp) : Math.round(current.main.temp),
        description: match?.weather?.[0]?.description || current.weather[0].description,
      });
    }

    setWeatherData({
      current: {
        temp: Math.round(current.main.temp),
        description: current.weather[0].main,
        humidity: current.main.humidity,
        windSpeed: Math.round(current.wind.speed * 2.237),
        rainPossibility: current.clouds?.all ?? 0,
        icon: current.weather[0].description,
      },
      hourly,
      daily,
      location: current.name,
    });
  };

  const setDemoData = () => {
    setWeatherData({
      current: {
        temp: 25,
        description: "Mostly Sunny",
        humidity: 88,
        windSpeed: 2,
        rainPossibility: 17,
        icon: "sunny",
      },
      hourly: [
        { time: 12, temp: 26 },
        { time: 16, temp: 29 },
        { time: 20, temp: 31 },
        { time: 22, temp: 28 },
        { time: 0, temp: 24 },
        { time: 4, temp: 18 },
        { time: 6, temp: 18 },
      ],
      daily: [
        { day: "Sunday", date: "Dec-07, 2025", temp: 27, description: "Sunny" },
        { day: "Monday", date: "Dec-08, 2025", temp: 28, description: "Sunny" },
        { day: "Tuesday", date: "Dec-09, 2025", temp: 22, description: "Cloudy" },
        { day: "Wednesday", date: "Dec-10, 2025", temp: 26, description: "Partly Cloudy" },
        { day: "Thursday", date: "Dec-11, 2025", temp: 18, description: "Rainy" },
      ],
      location,
    });
  };

  useEffect(() => {
    if (location) fetchWeather(location);
  }, [location]);

  const handleSearch = () => {
    if (inputValue.trim()) {
      setLocation(inputValue.trim());
      setInputValue("");
    }
  };

  const today = new Date();
  const todayDate = today.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
  const todayTime = today.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "numeric",
  });

  if (loading || !weatherData)
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent"></div>
          <p className="mt-4 text-slate-600">Loading weather...</p>
        </div>
      </div>
    );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {error && (
          <div className="mb-6 bg-amber-50 border-l-4 border-amber-400 p-4 rounded-lg shadow-sm">
            <p className="text-sm text-amber-800 flex items-center gap-2">
              <span className="text-lg">⚠️</span>
              {error}
            </p>
          </div>
        )}

        <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl overflow-hidden">
          <div className="flex flex-col lg:flex-row">
            {/* LEFT PANEL */}
            <div className="flex-1 p-8 lg:p-10">
              {/* Header */}
              <div className="mb-8">
                <div className="flex items-center gap-2 text-slate-600 mb-2">
                  <MapPin size={18} className="text-blue-500" />
                  <h2 className="text-2xl font-bold text-slate-800">{weatherData.location}</h2>
                </div>
                <p className="text-sm text-slate-500">
                  {todayDate} • {todayTime}
                </p>
              </div>

              {/* Current Weather */}
              <div className="bg-gradient-to-br from-blue-500 to-purple-600 rounded-3xl p-8 text-white shadow-lg mb-8">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-7xl font-bold mb-2">{weatherData.current.temp}°</p>
                    <p className="text-xl opacity-90">{weatherData.current.description}</p>
                  </div>
                  <div className="bg-white/20 backdrop-blur-sm p-6 rounded-2xl">
                    {getWeatherIcon(weatherData.current.icon, 80)}
                  </div>
                </div>
              </div>

              {/* Weather Stats */}
              <div className="grid grid-cols-3 gap-4 mb-8">
                <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-4 text-center">
                  <Droplets className="mx-auto mb-2 text-blue-600" size={24} />
                  <p className="text-xs text-slate-600 mb-1">Humidity</p>
                  <p className="text-2xl font-bold text-slate-800">{weatherData.current.humidity}%</p>
                </div>
                <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl p-4 text-center">
                  <Wind className="mx-auto mb-2 text-purple-600" size={24} />
                  <p className="text-xs text-slate-600 mb-1">Wind Speed</p>
                  <p className="text-2xl font-bold text-slate-800">{weatherData.current.windSpeed} mph</p>
                </div>
                <div className="bg-gradient-to-br from-teal-50 to-teal-100 rounded-2xl p-4 text-center">
                  <CloudDrizzle className="mx-auto mb-2 text-teal-600" size={24} />
                  <p className="text-xs text-slate-600 mb-1">Rain Chance</p>
                  <p className="text-2xl font-bold text-slate-800">{weatherData.current.rainPossibility}%</p>
                </div>
              </div>

              {/* Search Bar */}
              <div className="flex gap-3">
                <div className="flex-1 relative">
                  <input
                    type="text"
                    placeholder="Search for a city..."
                    className="w-full bg-slate-50 border-2 border-slate-200 rounded-2xl px-5 py-3.5 pr-12 focus:outline-none focus:border-blue-400 focus:bg-white transition-all"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                  />
                  <MapPin
                    size={20}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                </div>
                <button
                  onClick={handleSearch}
                  className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white px-6 py-3.5 rounded-2xl flex items-center gap-2 font-medium shadow-lg hover:shadow-xl transition-all"
                >
                  <Search size={20} /> Search
                </button>
              </div>
            </div>

            {/* RIGHT PANEL - 5 Day Forecast */}
            <div className="lg:w-[400px] bg-linear-to-b from-slate-50 to-white p-8 lg:p-10 border-t lg:border-t-0 lg:border-l border-slate-200">
              <h3 className="text-2xl font-bold text-slate-800 mb-6">5-Day Forecast</h3>
              
              <div className="space-y-4">
                {weatherData.daily.map((d, i) => (
                  <div
                    key={i}
                    className="bg-white rounded-2xl p-4 shadow-sm hover:shadow-md transition-all border border-slate-100"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-slate-800">{d.day}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{d.date}</p>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <div className="bg-gradient-to-br from-blue-50 to-purple-50 p-2 rounded-xl">
                          {getWeatherIcon(d.description, 28)}
                        </div>
                        <p className="text-2xl font-bold text-slate-800 w-16 text-right">{d.temp}°C</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RightWaithersec;