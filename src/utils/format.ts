export function formatDistance(distanceKm: number) {
  return `${distanceKm.toFixed(1)}km`
}

export function formatSeatsLeft(seatsLeft: number) {
  if (seatsLeft <= 0) {
    return '已满'
  }

  return `剩余 ${seatsLeft} 位`
}
