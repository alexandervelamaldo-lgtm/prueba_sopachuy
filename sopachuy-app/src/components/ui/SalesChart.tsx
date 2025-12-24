import React from 'react'

interface SalesChartProps {
  data: number[]
  width?: number
  height?: number
}

export const SalesChart: React.FC<SalesChartProps> = ({ data, width = 300, height = 80 }) => {
  if (!data || data.length === 0) return null

  const max = Math.max(...data)
  const min = Math.min(...data)
  const range = max - min || 1

  const points = data.map((d, i) => {
    const x = (i / (data.length - 1)) * width
    const y = height - ((d - min) / range) * height
    return `${x},${y}`
  }).join(' ')

  return (
    <svg width={width} height={height} className="block">
      <polyline
        fill="none"
        stroke="#ef4444"
        strokeWidth={2}
        points={points}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export default SalesChart
