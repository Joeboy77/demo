import { useEffect, useMemo, useState } from 'react'
import './App.css'
import { io, Socket } from 'socket.io-client'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import { BACKEND_URL } from './config'

type LocationPayload = { lat: number; lng: number; ts?: number }

function App() {
  const [connected, setConnected] = useState(false)
  const [lastUpdate, setLastUpdate] = useState<LocationPayload | null>(null)

  const socket: Socket = useMemo(() => io(BACKEND_URL), [])
  const position = lastUpdate ? [lastUpdate.lat, lastUpdate.lng] as [number, number] : [0, 0]

  useEffect(() => {
    // load initial last known location
    fetch(`${BACKEND_URL}/current`).then(r => r.json()).then(d => {
      if (d?.location) setLastUpdate(d.location)
    }).catch(() => {})
  }, [])

  function RecenterOnUpdate({ coords }: { coords: [number, number] }) {
    const map = useMap()
    useEffect(() => {
      map.setView(coords, 15)
    }, [coords, map])
    return null
  }

  // Fix default icon paths in Leaflet (Vite bundle)
  // @ts-ignore
  delete (L.Icon.Default.prototype as any)._getIconUrl
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: new URL('leaflet/dist/images/marker-icon-2x.png', import.meta.url).toString(),
    iconUrl: new URL('leaflet/dist/images/marker-icon.png', import.meta.url).toString(),
    shadowUrl: new URL('leaflet/dist/images/marker-shadow.png', import.meta.url).toString(),
  })

  useEffect(() => {
    socket.on('connect', () => setConnected(true))
    socket.on('disconnect', () => setConnected(false))
    socket.on('viewer:update', (payload: LocationPayload) => setLastUpdate(payload))
    return () => {
      socket.off('connect')
      socket.off('disconnect')
      socket.off('viewer:update')
      socket.close()
    }
  }, [socket])

  return (
    <div style={{ padding: 24 }}>
      <h1>GPS Viewer (web)</h1>
      <p>Status: {connected ? 'Connected' : 'Disconnected'}</p>
      <div id="map">
        <MapContainer center={position} zoom={2} style={{ height: '100%', width: '100%' }}>
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          />
          {lastUpdate && <RecenterOnUpdate coords={position} />}
          {lastUpdate && (
            <Marker position={position}>
              <Popup>
                Lat: {lastUpdate.lat}, Lng: {lastUpdate.lng}
              </Popup>
            </Marker>
          )}
        </MapContainer>
      </div>
    </div>
  )
}

export default App
