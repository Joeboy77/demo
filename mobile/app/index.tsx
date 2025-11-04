import { useEffect, useMemo, useState } from 'react'
import { View, Text, Button } from 'react-native'
import * as Location from 'expo-location'
import { io, Socket } from 'socket.io-client'
import { BACKEND_URL } from './config'

type LocationPayload = { lat: number; lng: number; ts: number }

export default function Index() {
  const [permission, setPermission] = useState<'granted' | 'denied' | 'undetermined'>('undetermined')
  const [sending, setSending] = useState(false)
  const [last, setLast] = useState<LocationPayload | null>(null)

  const socket: Socket = useMemo(() => io(BACKEND_URL), [])

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync()
      setPermission(status === 'granted' ? 'granted' : 'denied')
    })()
  }, [])

  useEffect(() => {
    let timer: NodeJS.Timeout | null = null
    if (sending && permission === 'granted') {
      timer = setInterval(async () => {
        const current = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced })
        const payload: LocationPayload = {
          lat: current.coords.latitude,
          lng: current.coords.longitude,
          ts: Date.now(),
        }
        setLast(payload)
        socket.emit('tracker:location', payload)
      }, 5000)
    }
    return () => {
      if (timer) clearInterval(timer)
    }
  }, [sending, permission, socket])

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 16 }}>
      <Text style={{ fontSize: 20, fontWeight: '600' }}>GPS Tracker (mobile)</Text>
      <Text>Permission: {permission}</Text>
      <Button title={sending ? 'Stop Sending' : 'Start Sending'} onPress={() => setSending((s) => !s)} disabled={permission !== 'granted'} />
      {last ? (
        <View style={{ marginTop: 12 }}>
          <Text>Lat: {last.lat}</Text>
          <Text>Lng: {last.lng}</Text>
          <Text>Timestamp: {last.ts}</Text>
        </View>
      ) : (
        <Text>No data yet</Text>
      )}
    </View>
  )
}


