/**
 * Job Selector Component
 * Allows selecting jobs for assignment calculation
 */
'use client'

import { useState } from 'react'
import { Checkbox } from '@/components/ui/Checkbox'
import { Button } from '@/components/ui/Button'
import { useJobs, Job } from '@/hooks/useJobs'

interface JobSelectorProps {
  selectedJobs: string[]
  onSelectionChange: (jobIds: string[]) => void
}

export function JobSelector({ selectedJobs, onSelectionChange }: JobSelectorProps) {
  const { data: jobs, isLoading } = useJobs({ status: 'pending' })
  const [searchTerm, setSearchTerm] = useState('')
  const [filter, setFilter] = useState('all')

  const filteredJobs = jobs?.filter((job: Job) => {
    const matchesSearch = job.job_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.destination_address.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesFilter = filter === 'all' || 
      (filter === 'high-priority' && job.priority >= 4) ||
      (filter === 'apartments' && job.property_type === 'apartment') ||
      (filter === 'houses' && job.property_type === 'house')
    
    return matchesSearch && matchesFilter
  }) || []

  const handleToggleJob = (jobId: string) => {
    if (selectedJobs.includes(jobId)) {
      onSelectionChange(selectedJobs.filter(id => id !== jobId))
    } else {
      onSelectionChange([...selectedJobs, jobId])
    }
  }

  const handleSelectAll = () => {
    onSelectionChange(filteredJobs.map((j: Job) => j.id))
  }

  const handleClearSelection = () => {
    onSelectionChange([])
  }

  const totalPackages = filteredJobs
    .filter((j: Job) => selectedJobs.includes(j.id))
    .reduce((sum: number, j: Job) => sum + j.packages, 0)

  return (
    <div className="space-y-4">
      <div className="flex gap-4 flex-wrap">
        <input
          type="text"
          placeholder="Search jobs..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-1 min-w-[200px] rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-700 dark:bg-gray-800"
        />
        
        <select 
          value={filter} 
          onChange={(e) => setFilter(e.target.value)}
          className="rounded-md border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800"
        >
          <option value="all">All Jobs</option>
          <option value="high-priority">High Priority</option>
          <option value="apartments">Apartments</option>
          <option value="houses">Houses</option>
        </select>
      </div>

      <div className="border rounded-lg p-4 space-y-3 max-h-96 overflow-y-auto dark:border-gray-700">
        {isLoading ? (
          <div className="text-center py-4 text-gray-500">Loading jobs...</div>
        ) : filteredJobs.length === 0 ? (
          <div className="text-center py-4 text-gray-500">No jobs found</div>
        ) : (
          filteredJobs.map((job: Job) => (
            <div
              key={job.id}
              className="flex items-start gap-3 p-3 border rounded-lg hover:bg-gray-50 transition dark:border-gray-700 dark:hover:bg-gray-800 cursor-pointer"
              onClick={() => handleToggleJob(job.id)}
            >
              <Checkbox
                checked={selectedJobs.includes(job.id)}
                onCheckedChange={() => handleToggleJob(job.id)}
                onClick={(e) => e.stopPropagation()}
              />
              
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <span className="font-semibold dark:text-white">{job.job_number}</span>
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    Priority: {job.priority}
                  </span>
                </div>
                
                <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  {job.packages} packages | {job.property_type === 'apartment' ? '🏢' : job.property_type === 'house' ? '🏠' : '🏪'} {job.property_type}
                </div>
                
                <div className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                  Distance: {job.route_distance.toFixed(1)}km | 
                  Difficulty: {job.route_difficulty.toFixed(1)} | 
                  Time: {job.estimated_time}min
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg dark:bg-blue-900/20">
        <div className="text-sm">
          <span className="font-semibold dark:text-white">Selected: {selectedJobs.length} jobs</span>
          <span className="text-gray-600 dark:text-gray-400 ml-4">Total Packages: {totalPackages}</span>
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
