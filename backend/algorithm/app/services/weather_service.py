"""
Weather service for the Fair Dispatch System.
Integrates with OpenWeatherMap API for weather data.
"""

import os
from typing import Optional
import httpx
from datetime import datetime

from app.models.schemas import WeatherData, WeatherCondition, Location


class WeatherService:
    """
    Service for fetching weather data from external APIs.
    Uses OpenWeatherMap API.
    """

    def __init__(self):
        """Initialize weather service"""
        self.api_key = os.getenv('OPENWEATHER_API_KEY', '')
        self.base_url = "https://api.openweathermap.org/data/2.5/weather"
        self.enabled = bool(self.api_key)

    async def get_weather(self, location: Location) -> Optional[WeatherData]:
        """
        Get current weather for a location.
        
        Args:
            location: Geographic location
            
        Returns:
            WeatherData or None if unavailable
        """
        if not self.enabled:
            return self._get_default_weather()
        
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                response = await client.get(
                    self.base_url,
                    params={
                        'lat': location.latitude,
                        'lon': location.longitude,
                        'appid': self.api_key,
                        'units': 'metric'
                    }
                )
                
                if response.status_code == 200:
                    data = response.json()
                    return self._parse_weather_response(data)
                else:
                    print(f"Weather API error: {response.status_code}")
                    return self._get_default_weather()
                    
        except Exception as e:
            print(f"Weather fetch error: {e}")
            return self._get_default_weather()

    def _parse_weather_response(self, data: dict) -> WeatherData:
        """Parse OpenWeatherMap API response"""
        
        # Map weather conditions
        weather_main = data.get('weather', [{}])[0].get('main', '').lower()
        condition_map = {
            'clear': WeatherCondition.CLEAR,
            'clouds': WeatherCondition.CLEAR,
            'rain': WeatherCondition.RAIN,
            'drizzle': WeatherCondition.RAIN,
            'thunderstorm': WeatherCondition.STORM,
            'snow': WeatherCondition.SNOW,
            'mist': WeatherCondition.FOG,
            'fog': WeatherCondition.FOG,
        }
        
        condition = condition_map.get(weather_main, WeatherCondition.CLEAR)
        
        # Extract data
        main_data = data.get('main', {})
        wind_data = data.get('wind', {})
        
        # Calculate precipitation chance (simplified)
        precipitation_chance = 0.0
        if condition in [WeatherCondition.RAIN, WeatherCondition.SNOW]:
            precipitation_chance = 0.7
        elif condition == WeatherCondition.STORM:
            precipitation_chance = 0.9
        
        # Visibility in km (API returns in meters)
        visibility_m = data.get('visibility', 10000)
        visibility_km = visibility_m / 1000.0
        
        return WeatherData(
            condition=condition,
            temperature=main_data.get('temp', 20.0),
            wind_speed=wind_data.get('speed', 0.0) * 3.6,  # m/s to km/h
            precipitation_chance=precipitation_chance,
            visibility=visibility_km,
            timestamp=datetime.utcnow()
        )

    def _get_default_weather(self) -> WeatherData:
        """Return default weather when API unavailable"""
        return WeatherData(
            condition=WeatherCondition.CLEAR,
            temperature=20.0,
            wind_speed=10.0,
            precipitation_chance=0.0,
            visibility=10.0,
            timestamp=datetime.utcnow()
        )

    async def get_weather_for_route(
        self,
        start: Location,
        end: Location
    ) -> WeatherData:
        """
        Get weather for a delivery route.
        Currently uses destination weather, could be enhanced with route average.
        
        Args:
            start: Starting location
            end: Destination location
            
        Returns:
            WeatherData for the route
        """
        # For simplicity, use destination weather
        # Could be enhanced to fetch multiple points and average
        return await self.get_weather(end)
