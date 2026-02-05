"""
Offline data service for fallback when database is unavailable.
Provides JSON-based data for demos and offline operation.
"""

import json
from pathlib import Path
from typing import Dict, List, Any, Optional
from datetime import datetime


class OfflineDataService:
    """Service for loading and serving offline JSON data"""
    
    def __init__(self):
        """Initialize the offline data service"""
        self.data_file = Path(__file__).parent.parent / "data" / "offline_data.json"
        self._data: Optional[Dict[str, Any]] = None
        self._load_data()
    
    def _load_data(self):
        """Load offline data from JSON file"""
        try:
            if self.data_file.exists():
                with open(self.data_file, 'r', encoding='utf-8') as f:
                    self._data = json.load(f)
                print(f"✅ Offline data loaded: {len(self._data.get('drivers', []))} drivers, "
                      f"{len(self._data.get('jobs', []))} jobs")
            else:
                print(f"⚠️  Offline data file not found: {self.data_file}")
                self._data = self._get_default_data()
        except Exception as e:
            print(f"⚠️  Error loading offline data: {e}")
            self._data = self._get_default_data()
    
    def _get_default_data(self) -> Dict[str, Any]:
        """Return minimal default data structure"""
        return {
            "drivers": [],
            "jobs": [],
            "fairness_metrics": {
                "gini_coefficient": 0.0,
                "average_workload": 0.0,
                "std_deviation": 0.0,
                "drivers_in_recovery": 0,
                "drivers_in_catchup": 0
            },
            "assignments": []
        }
    
    @property
    def is_available(self) -> bool:
        """Check if offline data is available"""
        return self._data is not None and len(self._data.get('drivers', [])) > 0
    
    def get_drivers(self, status: Optional[str] = None) -> List[Dict[str, Any]]:
        """Get all drivers or filter by status"""
        if not self._data:
            return []
        
        drivers = self._data.get('drivers', [])
        
        if status and status != "all":
            drivers = [d for d in drivers if d.get('status') == status]
        
        return drivers
    
    def get_driver_by_id(self, driver_id: str) -> Optional[Dict[str, Any]]:
        """Get a specific driver by ID"""
        if not self._data:
            return None
        
        for driver in self._data.get('drivers', []):
            if driver.get('id') == driver_id:
                return driver
        
        return None
    
    def get_jobs(self, status: Optional[str] = None) -> List[Dict[str, Any]]:
        """Get all jobs or filter by status"""
        if not self._data:
            return []
        
        jobs = self._data.get('jobs', [])
        
        if status and status != "all":
            jobs = [j for j in jobs if j.get('status') == status]
        
        return jobs
    
    def get_job_by_id(self, job_id: str) -> Optional[Dict[str, Any]]:
        """Get a specific job by ID"""
        if not self._data:
            return None
        
        for job in self._data.get('jobs', []):
            if job.get('id') == job_id:
                return job
        
        return None
    
    def get_fairness_metrics(self) -> Dict[str, Any]:
        """Get fairness metrics"""
        if not self._data:
            return self._get_default_data()['fairness_metrics']
        
        return self._data.get('fairness_metrics', {})
    
    def get_assignments(self) -> List[Dict[str, Any]]:
        """Get all assignments"""
        if not self._data:
            return []
        
        return self._data.get('assignments', [])
    
    def get_driver_workload(self, driver_id: str) -> Dict[str, Any]:
        """Get workload information for a specific driver"""
        driver = self.get_driver_by_id(driver_id)
        
        if not driver:
            return {
                "driver_id": driver_id,
                "workload_today": 0,
                "workload_week": 0,
                "burnout_score": 0.0,
                "fairness_score": 0.0,
                "status": "unknown"
            }
        
        return {
            "driver_id": driver_id,
            "name": driver.get('name'),
            "workload_today": driver.get('completed_deliveries_today', 0),
            "workload_week": driver.get('completed_deliveries_today', 0) * 5,  # Estimate
            "burnout_score": driver.get('burnout_score', 0.0),
            "fairness_score": driver.get('fairness_score', 0.0),
            "performance_rating": driver.get('performance_rating', 0.0),
            "hours_today": driver.get('hours_today', 0.0),
            "total_distance_today": driver.get('total_distance_today', 0.0),
            "status": "available" if driver.get('burnout_score', 0) < 0.7 else "recovery"
        }
    
    def get_team_dashboard(self) -> Dict[str, Any]:
        """Get team dashboard data"""
        drivers = self.get_drivers()
        metrics = self.get_fairness_metrics()
        
        total_deliveries = sum(d.get('completed_deliveries_today', 0) for d in drivers)
        avg_burnout = sum(d.get('burnout_score', 0) for d in drivers) / len(drivers) if drivers else 0
        avg_fairness = sum(d.get('fairness_score', 0) for d in drivers) / len(drivers) if drivers else 0
        
        return {
            "total_drivers": len(drivers),
            "available_drivers": len([d for d in drivers if d.get('status') == 'available']),
            "total_deliveries_today": total_deliveries,
            "average_burnout": round(avg_burnout, 2),
            "average_fairness": round(avg_fairness, 2),
            "gini_coefficient": metrics.get('gini_coefficient', 0.0),
            "drivers_in_recovery": metrics.get('drivers_in_recovery', 0),
            "drivers_in_catchup": metrics.get('drivers_in_catchup', 0),
            "timestamp": datetime.utcnow().isoformat()
        }
    
    def calculate_assignment_explanation(self, driver_id: str, job_id: str) -> Dict[str, Any]:
        """Generate explanation for an assignment"""
        driver = self.get_driver_by_id(driver_id)
        job = self.get_job_by_id(job_id)
        
        if not driver or not job:
            return {
                "explanation": "Assignment information not available",
                "factors": []
            }
        
        explanation = f"{driver.get('name')} is assigned this route because:\n"
        factors = []
        
        # Experience match
        if driver.get('experience_level', 0) >= 7:
            explanation += f"- High experience level ({driver.get('experience_level')}/10) matches the route requirements\n"
            factors.append("experience_match")
        
        # Low burnout
        if driver.get('burnout_score', 1.0) < 0.5:
            explanation += f"- Low burnout score ({driver.get('burnout_score'):.2f}) indicates capacity for work\n"
            factors.append("low_burnout")
        
        # Good performance
        if driver.get('performance_rating', 0) >= 0.85:
            explanation += f"- Excellent performance rating ({driver.get('performance_rating'):.2f})\n"
            factors.append("high_performance")
        
        # Fairness
        if driver.get('fairness_score', 0) < 0.8:
            explanation += "- Assignment helps improve driver's fairness score\n"
            factors.append("fairness_improvement")
        
        return {
            "explanation": explanation,
            "primary_reason": factors[0] if factors else "optimal_match",
            "contributing_factors": factors,
            "driver": driver.get('name'),
            "job": job.get('job_number'),
            "score": 88.5  # Mock score
        }
