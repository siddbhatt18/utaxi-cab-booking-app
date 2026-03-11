"use client";

import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// BUG FIX: Leaflet marker icon fix for Next.js App Router
const customIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

// Default map center
const defaultCenter = { lat: 28.6139, lng: 77.2090 };

export default function Map() {
  return (
    <MapContainer 
      center={defaultCenter} 
      zoom={13} 
      style={{ width: "100%", height: "100%", zIndex: 0 }}
      zoomControl={false} // Cleaner UI
    >
      {/* AESTHETIC FIX: Minimalist grayscale map tiles to match the UI */}
      <TileLayer
        attribution='&copy; <a href="https://carto.com/">CartoDB</a> | &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
      />
      
      {/* Missing Marker Fix */}
      <Marker position={defaultCenter} icon={customIcon}>
        <Popup className="font-sans text-sm font-medium text-gray-900">
          Your current location.
        </Popup>
      </Marker>
    </MapContainer>
  );
}