"""
Explainable AI system for the Fair Dispatch System.
Provides transparency and natural language explanations for all decisions.
"""

from typing import List, Dict, Optional, Any
from datetime import datetime, timedelta
import statistics

from app.models.schemas import (
    DeliveryPerson,
    Assignment,
    FairnessMetrics,
    WorkloadEntry,
    TeamFairnessReport
)


class ExplainableAI:
    """
    Provides transparency and explainability for assignment decisions.
    Generates natural language explanations and fairness reports.
    """

    def generate_driver_explanation(
        self,
        driver_id: str,
        assignment: Assignment,
        all_assignments: List[Assignment],
        fairness_metrics: FairnessMetrics
    ) -> Dict[str, Any]:
        """
        Generate comprehensive explanation for a driver's assignment.
        
        Returns:
            Dictionary with natural language explanations
        """
        explanation = {
            'driver_id': driver_id,
            'assignment_id': assignment.job_id,
            'summary': self._generate_summary(assignment),
            'why_you': self._explain_why_chosen(assignment, fairness_metrics),
            'fairness_standing': self._explain_fairness_standing(fairness_metrics),
            'score_breakdown': self._explain_scores(assignment.score_breakdown),
            'alternatives_explanation': self._explain_alternatives(assignment.explanation.alternatives_considered),
            'what_this_means': assignment.explanation.driver_benefit,
            'can_contest': True,
            'contest_deadline': datetime.utcnow() + timedelta(hours=2)
        }
        
        return explanation

    def _generate_summary(self, assignment: Assignment) -> str:
        """Generate brief summary of the assignment"""
        score_pct = int(assignment.score * 100)
        return (
            f"You were assigned this delivery with a match score of {score_pct}%. "
            f"{assignment.explanation.primary_reason}."
        )

    def _explain_why_chosen(self, assignment: Assignment, fairness_metrics: FairnessMetrics) -> str:
        """Explain why this driver was chosen"""
        reasons = [assignment.explanation.primary_reason]
        
        if assignment.explanation.contributing_factors:
            reasons.extend(assignment.explanation.contributing_factors[:2])
        
        if fairness_metrics.needs_recovery:
            reasons.append("You're in recovery mode after recent difficult deliveries")
        elif fairness_metrics.needs_catchup:
            reasons.append("You're in catch-up mode to balance your workload")
        
        return " Additionally, " + ". ".join(reasons[1:]) + "." if len(reasons) > 1 else reasons[0]

    def _explain_fairness_standing(self, fairness_metrics: FairnessMetrics) -> Dict[str, Any]:
        """Explain driver's fairness standing"""
        return {
            'your_deliveries_today': fairness_metrics.deliveries_today,
            'team_average_today': fairness_metrics.team_avg_deliveries,
            'your_difficulty_average': round(fairness_metrics.avg_difficulty_today, 2),
            'team_difficulty_average': round(fairness_metrics.team_avg_difficulty, 2),
            'fairness_score': round(fairness_metrics.fairness_score, 2),
            'status': self._get_fairness_status(fairness_metrics),
            'explanation': fairness_metrics.driver_name + "'s fairness standing"
        }

    def _get_fairness_status(self, fairness_metrics: FairnessMetrics) -> str:
        """Get human-readable fairness status"""
        if fairness_metrics.needs_recovery:
            return "Recovery Mode - Getting easier assignments"
        elif fairness_metrics.needs_catchup:
            return "Catch-up Mode - Getting more assignments"
        elif abs(fairness_metrics.deviation_from_average) < 0.1:
            return "Balanced - Fair workload distribution"
        elif fairness_metrics.deviation_from_average > 0.2:
            return "Above Average - May get easier assignments soon"
        else:
            return "Normal - Standard workload"

    def _explain_scores(self, score_breakdown) -> List[Dict[str, Any]]:
        """Explain individual score components"""
        score_explanations = [
            {
                'factor': 'Distance',
                'score': round(score_breakdown.distance_score, 2),
                'weight': score_breakdown.weights['distance'],
                'meaning': self._interpret_distance_score(score_breakdown.distance_score)
            },
            {
                'factor': 'Experience Match',
                'score': round(score_breakdown.experience_score, 2),
                'weight': score_breakdown.weights['experience'],
                'meaning': self._interpret_experience_score(score_breakdown.experience_score)
            },
            {
                'factor': 'Capacity Fit',
                'score': round(score_breakdown.capacity_score, 2),
                'weight': score_breakdown.weights['capacity'],
                'meaning': self._interpret_capacity_score(score_breakdown.capacity_score)
            },
            {
                'factor': 'Fairness Balance',
                'score': round(score_breakdown.fairness_score, 2),
                'weight': score_breakdown.weights['fairness'],
                'meaning': self._interpret_fairness_score(score_breakdown.fairness_score)
            },
            {
                'factor': 'Energy Level',
                'score': round(score_breakdown.burnout_score, 2),
                'weight': score_breakdown.weights['burnout'],
                'meaning': self._interpret_burnout_score(score_breakdown.burnout_score)
            }
        ]
        
        return sorted(score_explanations, key=lambda x: x['score'] * x['weight'], reverse=True)

    def _interpret_distance_score(self, score: float) -> str:
        """Interpret distance score"""
        if score > 0.8:
            return "Very close to your current location"
        elif score > 0.6:
            return "Reasonably close, efficient route"
        elif score > 0.4:
            return "Moderate distance"
        else:
            return "Farther distance, but other factors compensate"

    def _interpret_experience_score(self, score: float) -> str:
        """Interpret experience match score"""
        if score > 0.8:
            return "Perfect match for your skill level"
        elif score > 0.6:
            return "Good match for your experience"
        elif score > 0.4:
            return "Acceptable challenge level"
        else:
            return "Challenging but manageable"

    def _interpret_capacity_score(self, score: float) -> str:
        """Interpret capacity score"""
        if score > 0.8:
            return "Optimal use of your available capacity"
        elif score > 0.6:
            return "Good capacity utilization"
        else:
            return "Has capacity available"

    def _interpret_fairness_score(self, score: float) -> str:
        """Interpret fairness score"""
        if score > 0.8:
            return "Helps balance your workload with team"
        elif score > 0.6:
            return "Maintains fair distribution"
        elif score > 0.4:
            return "Normal workload allocation"
        else:
            return "You've had sufficient work recently"

    def _interpret_burnout_score(self, score: float) -> str:
        """Interpret burnout prevention score"""
        if score > 0.8:
            return "You're fresh and ready"
        elif score > 0.6:
            return "Good energy level"
        elif score > 0.4:
            return "Moderate energy, manageable"
        else:
            return "Easier assignment for recovery"

    def _explain_alternatives(self, alternatives: List) -> Optional[List[Dict[str, str]]]:
        """Explain alternative drivers that were considered"""
        if not alternatives:
            return None
        
        return [
            {
                'driver': alt.person_name,
                'score': round(alt.score, 2),
                'why_not_chosen': alt.reason_not_chosen
            }
            for alt in alternatives
        ]

    def generate_fairness_report(
        self,
        all_metrics: List[FairnessMetrics],
        date: datetime
    ) -> TeamFairnessReport:
        """
        Generate team-wide fairness report.
        
        Args:
            all_metrics: Fairness metrics for all drivers
            date: Report date
            
        Returns:
            Comprehensive team fairness report
        """
        if not all_metrics:
            return TeamFairnessReport(
                date=date,
                total_drivers=0,
                total_jobs=0,
                gini_coefficient=0.0,
                std_deviation=0.0,
                fairness_metrics=[],
                drivers_in_recovery=[],
                drivers_in_catchup=[]
            )
        
        # Calculate Gini coefficient
        deliveries = [m.deliveries_today for m in all_metrics]
        gini = self._calculate_gini_coefficient(deliveries)
        
        # Calculate standard deviation
        std_dev = statistics.stdev(deliveries) if len(deliveries) > 1 else 0.0
        
        # Identify drivers needing special modes
        drivers_in_recovery = [m.driver_name for m in all_metrics if m.needs_recovery]
        drivers_in_catchup = [m.driver_name for m in all_metrics if m.needs_catchup]
        
        return TeamFairnessReport(
            date=date,
            total_drivers=len(all_metrics),
            total_jobs=sum(m.deliveries_today for m in all_metrics),
            gini_coefficient=gini,
            std_deviation=std_dev,
            fairness_metrics=all_metrics,
            drivers_in_recovery=drivers_in_recovery,
            drivers_in_catchup=drivers_in_catchup
        )

    def _calculate_gini_coefficient(self, values: List[float]) -> float:
        """
        Calculate Gini coefficient for inequality measurement.
        
        Returns:
            0.0 = perfect equality
            1.0 = perfect inequality
            < 0.3 = acceptable fairness
        """
        if not values or len(values) < 2:
            return 0.0
        
        sorted_values = sorted(values)
        n = len(sorted_values)
        cumsum = 0
        
        for i, val in enumerate(sorted_values):
            cumsum += (2 * (i + 1) - n - 1) * val
        
        return cumsum / (n * sum(sorted_values)) if sum(sorted_values) > 0 else 0.0

    def generate_contest_review(
        self,
        assignment: Assignment,
        contest_reason: str,
        fairness_metrics: FairnessMetrics
    ) -> Dict[str, Any]:
        """
        Review a contested assignment and provide explanation.
        
        Returns:
            Review decision with detailed reasoning
        """
        # Analyze the contest
        review = {
            'assignment_id': assignment.job_id,
            'driver_id': assignment.person_id,
            'contest_reason': contest_reason,
            'original_score': round(assignment.score, 2),
            'review_outcome': None,
            'explanation': None,
            'recommended_action': None
        }
        
        # Check if assignment was actually unfair
        is_unfair = (
            assignment.score < 0.4 or
            (fairness_metrics.needs_recovery and assignment.score_breakdown.burnout_score < 0.5) or
            (fairness_metrics.deviation_from_average > 0.5)
        )
        
        if is_unfair:
            review['review_outcome'] = 'VALID_CONCERN'
            review['explanation'] = (
                "After reviewing your contest, we found that this assignment may not have been optimal. "
                "Your concerns about fairness are valid."
            )
            review['recommended_action'] = 'REASSIGN'
        else:
            review['review_outcome'] = 'ASSIGNMENT_APPROPRIATE'
            review['explanation'] = (
                "After careful review, this assignment was made fairly considering all factors. "
                f"Your match score of {review['original_score']} reflects: "
                f"{assignment.explanation.primary_reason}. "
                "The system considered your workload, experience, and team balance."
            )
            review['recommended_action'] = 'MAINTAIN'
        
        return review

    def generate_dashboard_alerts(self, report: TeamFairnessReport) -> List[str]:
        """Generate alerts for fairness dashboard"""
        alerts = []
        
        if report.gini_coefficient > 0.3:
            alerts.append(f"⚠️ High inequality detected (Gini: {report.gini_coefficient:.2f}). Workload imbalance.")
        
        if report.std_deviation > 5:
            alerts.append(f"⚠️ Large variation in deliveries (σ: {report.std_deviation:.1f}). Some drivers overworked.")
        
        if len(report.drivers_in_recovery) > 0:
            alerts.append(f"ℹ️ {len(report.drivers_in_recovery)} driver(s) in recovery mode.")
        
        if len(report.drivers_in_catchup) > 0:
            alerts.append(f"ℹ️ {len(report.drivers_in_catchup)} driver(s) in catch-up mode.")
        
        # Check for extreme cases
        if report.fairness_metrics:
            max_deliveries = max(m.deliveries_today for m in report.fairness_metrics)
            min_deliveries = min(m.deliveries_today for m in report.fairness_metrics)
            
            if max_deliveries - min_deliveries > 10:
                alerts.append(f"🔴 Extreme workload gap: {max_deliveries - min_deliveries} deliveries difference.")
        
        if not alerts:
            alerts.append("✅ Fair workload distribution maintained.")
        
        return alerts

    def generate_recommendations(self, report: TeamFairnessReport) -> List[str]:
        """Generate recommendations for improving fairness"""
        recommendations = []
        
        if report.gini_coefficient > 0.3:
            recommendations.append(
                "Increase fairness weight in algorithm to prioritize workload balance."
            )
        
        if len(report.drivers_in_recovery) > 2:
            recommendations.append(
                "Multiple drivers need recovery. Consider hiring temporary support or reducing daily targets."
            )
        
        if report.std_deviation > 5:
            recommendations.append(
                "Enable catch-up mode for underworked drivers to balance the team."
            )
        
        # Check for consistently overworked drivers
        overworked = [m for m in report.fairness_metrics if m.deviation_from_average > 0.3]
        if len(overworked) > 0:
            recommendations.append(
                f"Review workload for {', '.join(m.driver_name for m in overworked)}. "
                f"Consider temporary workload reduction."
            )
        
        if not recommendations:
            recommendations.append("Current fairness strategy is working well. Maintain current settings.")
        
        return recommendations
