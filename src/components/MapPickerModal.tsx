import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { X } from 'lucide-react';

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface MapPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialCoordinates?: string;
  onConfirm?: (coordinates: string) => void;
  readOnly?: boolean;
}

function LocationMarker({ position, setPosition, readOnly }: { position: L.LatLng | null, setPosition: (pos: L.LatLng) => void, readOnly?: boolean }) {
  const map = useMapEvents({
    click(e) {
      setPosition(e.latlng);
    },
  });



  return position === null ? null : (
    <Marker position={position}></Marker>
  );
}

export function MapPickerModal({ isOpen, onClose, initialCoordinates, onConfirm, readOnly }: MapPickerModalProps) {
  const [position, setPosition] = useState<L.LatLng | null>(null);

  useEffect(() => {
    if (isOpen && initialCoordinates) {
      const [lat, lng] = initialCoordinates.split(',').map(s => parseFloat(s.trim()));
      if (!isNaN(lat) && !isNaN(lng)) {
        setPosition(new L.LatLng(lat, lng));
      } else {
        setPosition(null);
      }
    } else if (!isOpen) {
      // Reset position when closed without initial
      setPosition(null);
    }
  }, [isOpen, initialCoordinates]);

  if (!isOpen) return null;

  const defaultCenter: [number, number] = [33.5731, -7.5898];

  const handleConfirm = () => {
    if (position && onConfirm) {
      onConfirm(`${position.lat.toFixed(5)}, ${position.lng.toFixed(5)}`);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
      <div className="bg-white dark:bg-dark-card rounded-xl max-w-3xl w-full overflow-hidden shadow-2xl animate-in zoom-in-95 flex flex-col" style={{ height: '70vh', maxHeight: '600px' }}>
        <div className="p-4 border-b border-slate-100 dark:border-dark-border flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900 dark:text-dark-text-primary">{readOnly ? 'Localisation sur la carte' : 'Choose on Map'}</h3>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-md transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="flex-1 p-0 relative w-full h-full">
          <MapContainer 
            center={position ? [position.lat, position.lng] : defaultCenter} 
            zoom={position ? 13 : 6} 
            style={{ height: '100%', width: '100%' }}
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            />
            <LocationMarker position={position} setPosition={setPosition} readOnly={readOnly} />
          </MapContainer>
        </div>
        
        {readOnly ? (
        <div className="p-4 border-t border-slate-100 dark:border-dark-border flex items-center justify-end bg-slate-50 dark:bg-dark-bg">
          <button 
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium bg-slate-200 dark:bg-dark-border hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-lg transition-colors"
          >
            Fermer
          </button>
        </div>
      ) : (
        <div className="p-4 border-t border-slate-100 dark:border-dark-border flex items-center justify-between bg-slate-50 dark:bg-dark-bg">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {position ? `Selected: ${position.lat.toFixed(5)}, ${position.lng.toFixed(5)}` : 'Click on the map to place a marker'}
          </p>
          <div className="flex items-center gap-3">
            <button 
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-dark-text-disabled hover:bg-slate-200 dark:hover:bg-dark-border rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button 
              onClick={handleConfirm}
              disabled={!position}
              className="px-4 py-2 text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:opacity-50"
            >
              Confirm Location
            </button>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
