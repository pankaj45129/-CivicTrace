import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import markerIcon2xUrl from 'leaflet/dist/images/marker-icon-2x.png'
import markerIconUrl from 'leaflet/dist/images/marker-icon.png'
import markerShadowUrl from 'leaflet/dist/images/marker-shadow.png'
import { useEffect, useState } from 'react'
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet'

// Default initial viewport only — never submitted unless the citizen selects a pin
const DEFAULT_CENTER = [20.5937, 78.9629]
const DEFAULT_ZOOM = 5
const PIN_ZOOM = 16

const PIN_ICON = L.icon({
  iconUrl: markerIconUrl,
  iconRetinaUrl: markerIcon2xUrl,
  shadowUrl: markerShadowUrl,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
})

function roundCoordinate(value) {
  return Number(value.toFixed(6))
}

function MapClickHandler({ disabled, onPick }) {
  useMapEvents({
    click(event) {
      if (disabled) return
      onPick({
        latitude: roundCoordinate(event.latlng.lat),
        longitude: roundCoordinate(event.latlng.lng),
      })
    },
  })

  return null
}

function MapViewportSync({ focusTarget }) {
  const map = useMap()

  useEffect(() => {
    if (!focusTarget) return
    map.setView([focusTarget.latitude, focusTarget.longitude], PIN_ZOOM, {
      animate: true,
    })
  }, [focusTarget, map])

  return null
}

export function LocationPickerMap({
  coordinates,
  onSelectCoordinates,
  onClearCoordinates,
  disabled = false,
  error = '',
}) {
  const [isLocating, setIsLocating] = useState(false)
  const [geoMessage, setGeoMessage] = useState('')
  const [tileError, setTileError] = useState(false)
  const [focusTarget, setFocusTarget] = useState(null)

  const hasCoordinates =
    coordinates &&
    typeof coordinates.latitude === 'number' &&
    typeof coordinates.longitude === 'number'

  function handleMapPick(nextCoords) {
    setGeoMessage('')
    onSelectCoordinates(nextCoords)
  }

  function handleMarkerDragEnd(event) {
    if (disabled) return
    const latLng = event.target.getLatLng()
    setGeoMessage('')
    onSelectCoordinates({
      latitude: roundCoordinate(latLng.lat),
      longitude: roundCoordinate(latLng.lng),
    })
  }

  function handleUseCurrentLocation() {
    if (disabled || isLocating) return

    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      setGeoMessage(
        'Geolocation is not supported by your browser. Click on the map or enter the address manually.',
      )
      return
    }

    setIsLocating(true)
    setGeoMessage('')

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const nextCoords = {
          latitude: roundCoordinate(position.coords.latitude),
          longitude: roundCoordinate(position.coords.longitude),
        }
        onSelectCoordinates(nextCoords)
        setFocusTarget({ ...nextCoords, requestId: Date.now() })
        setIsLocating(false)
      },
      (geoError) => {
        setIsLocating(false)
        if (geoError.code === geoError.PERMISSION_DENIED) {
          setGeoMessage(
            'Location permission was denied. You can still click on the map or type the address manually.',
          )
        } else if (geoError.code === geoError.POSITION_UNAVAILABLE) {
          setGeoMessage(
            'Current location is unavailable right now. Please click on the map or type the address manually.',
          )
        } else if (geoError.code === geoError.TIMEOUT) {
          setGeoMessage(
            'Location request timed out. Please try again or pick a spot directly on the map.',
          )
        } else {
          setGeoMessage(
            'Unable to detect your current location. You can still click on the map or type the address manually.',
          )
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      },
    )
  }

  function handleClear() {
    setGeoMessage('')
    onClearCoordinates()
  }

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="block text-sm font-semibold text-ink-secondary">
            Pin on map <span className="font-normal text-ink-muted">(optional)</span>
          </span>
          <p className="text-xs text-ink-muted">
            Click on the map to drop a pin, or drag the marker to adjust it.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {hasCoordinates && (
            <button
              type="button"
              disabled={disabled || isLocating}
              onClick={handleClear}
              className="cursor-pointer rounded-lg border border-border-strong bg-surface px-2.5 py-1.5 text-xs font-semibold text-ink-secondary transition-colors hover:bg-surface-muted hover:text-ink disabled:cursor-not-allowed disabled:opacity-60"
            >
              Clear pin
            </button>
          )}
          <button
            type="button"
            disabled={disabled || isLocating}
            onClick={handleUseCurrentLocation}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-brand-200 bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-800 transition-colors hover:bg-brand-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <svg
              viewBox="0 0 24 24"
              width="14"
              height="14"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="3" />
              <path d="M12 2v3" />
              <path d="M12 19v3" />
              <path d="M2 12h3" />
              <path d="M19 12h3" />
            </svg>
            <span>{isLocating ? 'Locating\u2026' : 'Use My Current Location'}</span>
          </button>
        </div>
      </div>

      {/* isolate + z-0 prevents Leaflet panes (z-400+) from overlapping the sticky Navbar */}
      <div
        className={`relative isolate z-0 h-64 w-full overflow-hidden rounded-xl border sm:h-72 ${
          error ? 'border-status-urgent-dot' : 'border-border-strong'
        }`}
      >
        <MapContainer
          center={DEFAULT_CENTER}
          zoom={DEFAULT_ZOOM}
          scrollWheelZoom
          className="h-full w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            eventHandlers={{
              tileerror() {
                setTileError(true)
              },
              load() {
                setTileError(false)
              },
            }}
          />

          <MapClickHandler disabled={disabled} onPick={handleMapPick} />
          <MapViewportSync focusTarget={focusTarget} />

          {hasCoordinates && (
            <Marker
              position={[coordinates.latitude, coordinates.longitude]}
              draggable={!disabled}
              icon={PIN_ICON}
              eventHandlers={{
                dragend: handleMarkerDragEnd,
              }}
            />
          )}
        </MapContainer>
      </div>

      {/* Selected Coordinates Readout */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-surface-muted/60 px-3 py-2 text-xs">
        {hasCoordinates ? (
          <span className="font-mono text-ink-secondary">
            Latitude: <strong className="text-ink">{coordinates.latitude.toFixed(6)}</strong>{' '}
            &middot; Longitude:{' '}
            <strong className="text-ink">{coordinates.longitude.toFixed(6)}</strong>
          </span>
        ) : (
          <span className="text-ink-muted">
            No map pin selected yet. Manual address above will still be submitted.
          </span>
        )}
      </div>

      {tileError && (
        <p role="status" className="text-xs font-medium text-status-progress-fg">
          OpenStreetMap tiles could not load right now. You can still submit your report using
          the manual location field above.
        </p>
      )}

      {geoMessage && (
        <p role="alert" className="text-xs font-medium text-status-urgent-fg">
          {geoMessage}
        </p>
      )}

      {error && (
        <p role="alert" className="text-xs font-medium text-status-urgent-fg">
          {error}
        </p>
      )}
    </div>
  )
}
