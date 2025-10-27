import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import crypto from 'crypto'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function hashIp(ip: string): string {
  return crypto.createHash('sha256').update(ip).digest('hex')
}

export function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371 // Earth's radius in km
  const dLat = toRad(lat2 - lat1)
  const dLon = toRad(lon2 - lon1)
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

function toRad(deg: number): number {
  return (deg * Math.PI) / 180
}

export function fuzzCoordinates(lat: number, lon: number, fuzzKm: number = 7): { lat: number; lon: number } {
  // Add random offset within fuzzKm radius
  const angle = Math.random() * 2 * Math.PI
  const radius = Math.random() * fuzzKm
  const deltaLat = (radius / 111) * Math.cos(angle) // 1 degree latitude ≈ 111km
  const deltaLon = (radius / (111 * Math.cos(toRad(lat)))) * Math.sin(angle)

  return {
    lat: lat + deltaLat,
    lon: lon + deltaLon,
  }
}

export function formatPrice(price: number, incVat: boolean = false): string {
  const formatted = new Intl.NumberFormat('en-EU', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 2,
  }).format(price)

  return incVat ? `${formatted} (incl. VAT)` : `${formatted} (excl. VAT)`
}

export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return new Intl.DateTimeFormat('en-EU', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(d)
}

export function formatDateTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return new Intl.DateTimeFormat('en-EU', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d)
}

export function getGradeDescription(grade: string): string {
  const descriptions = {
    A: 'New or like-new condition. No visible defects, full structural integrity.',
    B: 'Minor cosmetic defects but structurally sound. May have been repaired.',
    C: 'Visible wear and tear. Suitable for light-duty use or single-trip applications.',
  }
  return descriptions[grade as keyof typeof descriptions] || ''
}

export function getISPM15Description(ispm15: string): string {
  const descriptions = {
    ht: 'Heat Treatment - Wood heated to 56°C for 30 minutes. Required for most exports.',
    mb: 'Methyl Bromide - Chemical fumigation. Restricted in many regions.',
    none: 'No ISPM-15 treatment. Suitable for domestic use within EU only.',
  }
  return descriptions[ispm15 as keyof typeof descriptions] || ''
}
