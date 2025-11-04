import Constants from 'expo-constants'

const manifestExtra = (Constants as any).expoConfig?.extra || {}

export const BACKEND_URL: string = manifestExtra.BACKEND_URL || 'http://localhost:4000'

