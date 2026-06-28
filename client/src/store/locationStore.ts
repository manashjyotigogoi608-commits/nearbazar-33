import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface Coordinates {
  lat: number;
  lng: number;
}

interface LocationState {
  coords: Coordinates | null;
  areaName: string | null;
  source: 'gps' | 'manual' | null;
  setCoords: (coords: Coordinates) => void;
  setAreaName: (name: string) => void;
  setSource: (source: 'gps' | 'manual') => void;
  clearLocation: () => void;
}

export const useLocationStore = create<LocationState>()(
  persist(
    (set) => ({
      coords: null,
      areaName: null,
      source: null,
      setCoords: (coords) => set({ coords }),
      setAreaName: (areaName) => set({ areaName }),
      setSource: (source) => set({ source }),
      clearLocation: () => set({ coords: null, areaName: null, source: null }),
    }),
    { name: 'nearshop-location' }
  )
);
