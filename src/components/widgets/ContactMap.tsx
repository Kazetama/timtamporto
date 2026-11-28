"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useTheme } from "next-themes";
import { KEDIRI_SPOTS } from "@/constants/portfolio";

interface ContactMapProps {
  activeSpotId?: string;
  recenterSignal?: number;
}

export default function ContactMap({
  activeSpotId = "kediri",
  recenterSignal = 0,
}: ContactMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    if (!mapContainerRef.current) return;

    let timeoutId: ReturnType<typeof setTimeout> | undefined;

    if (!mapRef.current) {
      const initialSpot = KEDIRI_SPOTS[0];

      const map = L.map(mapContainerRef.current, {
        center: initialSpot.coords,
        zoom: initialSpot.zoom,
        zoomControl: false,
        scrollWheelZoom: false,
      });

      L.control
        .zoom({
          position: "bottomright",
        })
        .addTo(map);

      mapRef.current = map;

      const customIcon = L.divIcon({
        className: "custom-glowing-marker",
        html: `
          <div class="relative flex items-center justify-center w-8 h-8">
            <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-pink-400 opacity-60"></span>
            <span class="relative inline-flex rounded-full h-4 w-4 bg-gradient-to-tr from-[#FFAE88] via-[#F794D1] to-[#63C5F4] border-2 border-zinc-950 shadow-md"></span>
          </div>
        `,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });

      const marker = L.marker(initialSpot.coords, { icon: customIcon }).addTo(
        map
      );
      markerRef.current = marker;

      marker.bindPopup(
        `<div class="p-1 font-sans text-xs">
          <h4 class="font-bold text-sm mb-0.5">${initialSpot.label}</h4>
          <p class="opacity-80 leading-normal">${initialSpot.subtitle}</p>
        </div>`,
        { className: "custom-leaflet-popup" }
      );

      L.circle(initialSpot.coords, {
        radius: 10000,
        color: "#18181b",
        fillColor: "#F794D1",
        fillOpacity: 0.08,
        weight: 1.5,
        dashArray: "6, 6",
      }).addTo(map);

      timeoutId = setTimeout(() => {
        mapRef.current?.invalidateSize();
      }, 200);
    }

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        markerRef.current = null;
      }
    };
  }, []);

  // Fly to selected spot or recenter when user clicks controls
  useEffect(() => {
    if (!mapRef.current || !markerRef.current) return;
    const spot =
      KEDIRI_SPOTS.find((s) => s.id === activeSpotId) || KEDIRI_SPOTS[0];

    mapRef.current.flyTo(spot.coords, spot.zoom, { duration: 0.7 });
    markerRef.current.setLatLng(spot.coords);
    markerRef.current.setPopupContent(
      `<div class="p-1 font-sans text-xs">
        <h4 class="font-bold text-sm mb-0.5">${spot.label}</h4>
        <p class="opacity-80 leading-normal">${spot.subtitle}</p>
      </div>`
    );
  }, [activeSpotId, recenterSignal]);

  // Sync map tiles with active theme
  useEffect(() => {
    if (!mapRef.current) return;
    const map = mapRef.current;

    map.eachLayer((layer) => {
      if (layer instanceof L.TileLayer) {
        map.removeLayer(layer);
      }
    });

    const isDark = resolvedTheme === "dark";
    const tileUrl = isDark
      ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
      : "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png";

    L.tileLayer(tileUrl, {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
      maxZoom: 19,
    }).addTo(map);
  }, [resolvedTheme]);

  return (
    <div className="relative w-full h-full min-h-[280px] rounded-2xl overflow-hidden border border-border/80">
      <div ref={mapContainerRef} className="w-full h-full z-10" />
    </div>
  );
}
