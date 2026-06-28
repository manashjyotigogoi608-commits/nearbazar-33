import { useState, useEffect } from 'react';
import { useLocationStore } from '../store/locationStore';

const CACHE_KEY = 'nearshop_location';
const CACHE_MINUTES = 30;

export function useLocation() {
  const { coords, setCoords, areaName, setAreaName, source, setSource } = useLocationStore();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPermissionSheet, setShowPermissionSheet] = useState(false);

  useEffect(() => {
    const cached = localStorage.getItem(CACHE_KEY);
    if (cached) {
      try {
        const data = JSON.parse(cached);
        const age = (Date.now() - data.timestamp) / 1000 / 60;
        if (age < CACHE_MINUTES) {
          setCoords({ lat: data.lat, lng: data.lng });
          setAreaName(data.area_name);
          setSource(data.source);
          return;
        }
      } catch (_) {}
    }
    if (!coords) setShowPermissionSheet(true);
  }, []);

  const requestLocation = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const pos = await new Promise<GeolocationPosition>((res, rej) =>
        navigator.geolocation.getCurrentPosition(res, rej, {
          enableHighAccuracy: true, timeout: 8000, maximumAge: 0,
        })
      );

      const { latitude: lat, longitude: lng } = pos.coords;

      let areaData = { area_name: 'Gohpur', city: 'Gohpur' };
      try {
        const geoRes = await fetch(`/api/geocode/reverse?lat=${lat}&lng=${lng}`);
        areaData = await geoRes.json();
      } catch (_) {}

      const locationData = { lat, lng, area_name: areaData.area_name || 'Gohpur', source: 'gps', timestamp: Date.now() };
      localStorage.setItem(CACHE_KEY, JSON.stringify(locationData));
      setCoords({ lat, lng });
      setAreaName(locationData.area_name);
      setSource('gps');
      setShowPermissionSheet(false);
    } catch (err: any) {
      if (err.code === 1) setError('Location access was blocked');
      else if (err.code === 3) setError('Location timeout — select manually');
      else setError('Could not detect location');
    } finally {
      setIsLoading(false);
    }
  };

  const setManualLocation = (area: string, lat: number, lng: number) => {
    const data = { lat, lng, area_name: area, source: 'manual', timestamp: Date.now() };
    localStorage.setItem(CACHE_KEY, JSON.stringify(data));
    setCoords({ lat, lng });
    setAreaName(area);
    setSource('manual');
    setShowPermissionSheet(false);
  };

  return {
    coords, areaName, source, isLoading, error,
    showPermissionSheet, requestLocation, setManualLocation,
    refreshLocation: requestLocation, setShowPermissionSheet,
  };
}
