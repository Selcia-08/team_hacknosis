/**
 * Driver Selector Component
 * Allows selecting drivers for assignment calculation
 */
'use client'

import { useState } from 'react'
import { Checkbox } from '@/components/ui/Checkbox'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { useDrivers, Driver } from '@/hooks/useDrivers'

interface DriverSelectorProps {
  selectedDrivers: string[]
  onSelectionChange: (driverIds: string[]) => void
}

export function DriverSelector({ selectedDrivers, onSelectionChange }: DriverSelectorProps) {
  const { data: drivers, isLoading } = useDrivers({ status: 'available' })
  const [searchTerm, setSearchTerm] = useState('')

  const filteredDrivers = drivers?.filter((driver: Driver) => {
    const matchesSearch = driver.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      driver.employee_id.toLowerCase().includes(searchTerm.toLowerCase())
    
    return matchesSearch
  }) || []

  const handleToggleDriver = (driverId: string) => {
    if (selectedDrivers.includes(driverId)) {
      onSelectionChange(selectedDrivers.filter(id => id !== driverId))
    } else {
      onSelectionChange([...selectedDrivers, driverId])
    }
  }

  const handleSelectAll = () => {
    onSelectionChange(filteredDrivers.map((d: Driver) => d.id))
  }

  const handleClearSelection = () => {
    onSelectionChange([])
  }

  const totalCapacity = filteredDrivers
    .filter((d: Driver) => selectedDrivers.includes(d.id))
    .reduce((sum: number, d: Driver) => sum + (d.max_capacity - d.current_packages), 0)

  return (
    <div className="space-y-4">
      <div className="flex gap-4">
        <input
          type="text"
          placeholder="Search drivers..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-700 dark:bg-gray-800"
        />
      </div>

      <div className="border rounded-lg p-4 space-y-3 max-h-96 overflow-y-auto dark:border-gray-700">
        {isLoading ? (
          <div className="text-center py-4 text-gray-500">Loading drivers...</div>
        ) : filteredDrivers.length === 0 ? (
          <div className="text-center py-4 text-gray-500">No available drivers found</div>
        ) : (
          filteredDrivers.map((driver: Driver) => (
            <div
              key={driver.id}
              className="flex items-start gap-3 p-3 border rounded-lg hover:bg-gray-50 transition dark:border-gray-700 dark:hover:bg-gray-800 cursor-pointer"
              onClick={() => handleToggleDriver(driver.id)}
            >
              <Checkbox
                checked={selectedDrivers.includes(driver.id)}
                onCheckedChange={() => handleToggleDriver(driver.id)}
                onClick={(e) => e.stopPropagation()}
              />
              
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-semibold dark:text-white">{driver.name}</span>
                    <span className="text-sm text-gray-500 dark:text-gray-400 ml-2">
                      ({driver.employee_id})
                    </span>
                  </div>
                  <Badge variant="success">AVAILABLE</Badge>
                </div>
                
                <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  Experience: {driver.experience_level}/10 | 
                  Capacity: {driver.max_capacity - driver.current_packages}/{driver.max_capacity} available
                </div>
                
                <div className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                  Today's Deliveries: {driver.completed_deliveries_today} | 
                  Burnout: {(driver.burnout_score * 100).toFixed(0)}% | 
                  Rating: {(driver.performance_rating * 10).toFixed(1)}/10
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg dark:bg-green-900/20">
        <div className="text-sm">
          <span className="font-semibold dark:text-white">Selected: {selectedDrivers.length} drivers</span>
          <span className="text-gray-600 dark:text-gray-400 ml-4">Total Capacity: {totalCapacity} packages</span>
        </div>
        
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleSelectAll}>
            Select All
          </Button>
          <Button variant="outline" size="sm" onClick={handleClearSelection}>
            Clear
          </Button>
        </div>
      </div>
    </div>
  )
}
