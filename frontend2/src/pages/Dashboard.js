import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import PackageForm from '../components/PackageForm';
import PackageTable from '../components/PackageTable';
import BulkUpload from '../components/BulkUpload';
import StatCard from '../components/StatCard';
import Profile from './Profile';
import './Dashboard.css';
import { fetchPackages, createPackage, deletePackage } from '../services/api';

const AnimatedRing = ({ value, label }) => {
  const circumference = 2 * Math.PI * 54;
  const offset = circumference - (value / 100) * circumference;

  const status = value >= 85 ? 'Fair' : value >= 70 ? 'Needs Review' : 'Unfair';

  return (
    <div className="fairness-hero glass">
      <div className="fairness-hero-header">
        <h3>Overall Fairness Score</h3>
        <span className={`fairness-status status-${status.toLowerCase().replace(' ', '-')}`}>{status}</span>
      </div>
      <div className="fairness-hero-body">
        <div className="fairness-ring">
          <svg viewBox="0 0 140 140">
            <circle cx="70" cy="70" r="54" className="fairness-ring-bg" />
            <motion.circle
              cx="70"
              cy="70"
              r="54"
              className="fairness-ring-progress"
              strokeDasharray={circumference}
              strokeDashoffset={circumference}
              animate={{ strokeDashoffset: offset }}
              transition={{ duration: 1.4, ease: 'easeOut' }}
            />
          </svg>
          <div className="fairness-ring-value">
            <span>{Math.round(value)}%</span>
          </div>
        </div>
        <p className="fairness-hero-subtitle">All driver workloads are within acceptable deviation limits.</p>
      </div>
    </div>
  );
};

const KpiMetricCard = ({ icon, label, value }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let frame = 0;
    const totalFrames = 28;
    const interval = setInterval(() => {
      frame += 1;
      setCount(Math.round((value / totalFrames) * frame));
      if (frame >= totalFrames) clearInterval(interval);
    }, 40);
    return () => clearInterval(interval);
  }, [value]);

  return (
    <motion.div className="kpi-card glass" whileHover={{ y: -2 }}>
      <div className="kpi-icon">{icon}</div>
      <div className="kpi-label">{label}</div>
      <div className="kpi-value">{count}</div>
    </motion.div>
  );
};

const WorkloadBar = ({ item }) => {
  return (
    <div className="workload-bar-row">
      <div className="workload-bar-label">{item.driver}</div>
      <div className="workload-bar-track">
        <motion.div
          className={`workload-bar-fill workload-${item.level}`}
          initial={{ width: 0 }}
          animate={{ width: `${item.workload}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />
      </div>
      <div className="workload-bar-value">{item.workload}</div>
    </div>
  );
};

const Dashboard = ({ user, onLogout }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [packages, setPackages] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    today: 0,
    heavy: 0,
    apartments: 0
  });
  const [fairnessScore, setFairnessScore] = useState(94);
  const [kpiMetrics] = useState([
    { label: 'Total Drivers', value: 12, icon: '🚚' },
    { label: 'Active Routes', value: 28, icon: '🧭' },
    { label: 'Avg Packages / Driver', value: 42, icon: '📦' },
    { label: 'Drivers at Burnout Risk', value: 2, icon: '⚠️' }
  ]);
  const [workloadData, setWorkloadData] = useState([
    { driver: 'DRV-101', workload: 65, level: 'normal' },
    { driver: 'DRV-204', workload: 78, level: 'heavy' },
    { driver: 'DRV-305', workload: 52, level: 'normal' },
    { driver: 'DRV-412', workload: 88, level: 'overload' },
    { driver: 'DRV-528', workload: 61, level: 'normal' }
  ]);
  const [driverAssignments, setDriverAssignments] = useState([
    { id: 'DRV-101', name: 'John Smith', route: 'RT-17', workload: 65, risk: 'green', fairness: 'Balanced' },
    { id: 'DRV-204', name: 'Maria Garcia', route: 'RT-22', workload: 78, risk: 'yellow', fairness: 'Heavy' },
    { id: 'DRV-305', name: 'Alex Johnson', route: 'RT-09', workload: 52, risk: 'green', fairness: 'Light' },
    { id: 'DRV-412', name: 'Sarah Lee', route: 'RT-31', workload: 88, risk: 'red', fairness: 'Heavy' }
  ]);
  const [expandedDriver, setExpandedDriver] = useState(null);
  const [dispatchRunning, setDispatchRunning] = useState(false);
  const [simulationRunning, setSimulationRunning] = useState(false);
  const [orderVolume, setOrderVolume] = useState(60);
  const [badWeather, setBadWeather] = useState(false);
  const [driverAbsent, setDriverAbsent] = useState(false);
  const [policyStrictness, setPolicyStrictness] = useState('Balanced');
  const [simulationText, setSimulationText] = useState('Fairness changes from 94% → 87%');
  const [showReassignModal, setShowReassignModal] = useState(null);
  const [reassignDriver, setReassignDriver] = useState('');
  const [assignmentFilter, setAssignmentFilter] = useState('all');
  const [assignmentSearch, setAssignmentSearch] = useState('');
  const [expandedExplanation, setExpandedExplanation] = useState(null);
  const [selectedExplanation, setSelectedExplanation] = useState(0);
  const [explanationMode, setExplanationMode] = useState('simple');
  const [explanationsData] = useState([
    {
      driver: 'John Smith',
      route: 'R102',
      driverId: 'DRV-101',
      explanation: 'This route was assigned because the driver had lower workload yesterday, route difficulty is moderate, burnout risk is minimal, and the driver is closest to the pickup location.',
      factors: {
        pastWorkload: { value: 'Low', impact: 24, score: 65 },
        distance: { value: '8.2 km', impact: 18, score: 82 },
        routeDifficulty: { value: 'Moderate', impact: 22, score: 70 },
        burnoutRisk: { value: 'Minimal', impact: 28, score: 92 },
        weather: { value: 'Clear', impact: 8, score: 100 }
      },
      history: ['Heavy', 'Medium', 'Heavy', 'Light', 'Light'],
      fairnessScore: 94
    },
    {
      driver: 'Maria Garcia',
      route: 'R109',
      driverId: 'DRV-204',
      explanation: 'This route was assigned due to the driver\'s experience with challenging routes, acceptable workload levels, and proximity to the delivery area despite moderate burnout risk.',
      factors: {
        pastWorkload: { value: 'Medium', impact: 20, score: 78 },
        distance: { value: '12.5 km', impact: 15, score: 65 },
        routeDifficulty: { value: 'Hard', impact: 25, score: 60 },
        burnoutRisk: { value: 'Moderate', impact: 30, score: 72 },
        weather: { value: 'Rain', impact: 10, score: 80 }
      },
      history: ['Medium', 'Heavy', 'Light', 'Medium', 'Heavy'],
      fairnessScore: 78
    }
  ]);
  const [fairnessDateRange, setFairnessDateRange] = useState({
    start: '2026-02-01',
    end: '2026-02-05'
  });
  const [fairnessTrend] = useState([
    { date: '2026-02-01', day: 'Day 1', score: 86 },
    { date: '2026-02-02', day: 'Day 2', score: 88 },
    { date: '2026-02-03', day: 'Day 3', score: 90 },
    { date: '2026-02-04', day: 'Day 4', score: 92 },
    { date: '2026-02-05', day: 'Day 5', score: 94 }
  ]);
  const [driverDeviationData] = useState([
    { date: '2026-02-05', driverId: 'DRV-101', avgLoad: 62, todayLoad: 66 },
    { date: '2026-02-05', driverId: 'DRV-204', avgLoad: 74, todayLoad: 82 },
    { date: '2026-02-05', driverId: 'DRV-305', avgLoad: 55, todayLoad: 52 },
    { date: '2026-02-05', driverId: 'DRV-412', avgLoad: 81, todayLoad: 92 },
    { date: '2026-02-05', driverId: 'DRV-528', avgLoad: 60, todayLoad: 58 }
  ]);
  const [auditLogEntries] = useState([
    { timestamp: '2026-02-05 09:12', action: 'Route reassigned', impactFrom: 94, impactTo: 88 },
    { timestamp: '2026-02-04 16:40', action: 'Workload balanced', impactFrom: 90, impactTo: 92 },
    { timestamp: '2026-02-03 11:05', action: 'Driver swap', impactFrom: 88, impactTo: 90 },
    { timestamp: '2026-02-02 14:22', action: 'Weather adjustment', impactFrom: 86, impactTo: 88 },
    { timestamp: '2026-02-01 09:05', action: 'Daily optimization', impactFrom: 84, impactTo: 86 }
  ]);
  const [burnoutCorrelation] = useState([
    { driverId: 'DRV-101', workload: 66, risk: 'Low' },
    { driverId: 'DRV-204', workload: 82, risk: 'Moderate' },
    { driverId: 'DRV-305', workload: 52, risk: 'Low' },
    { driverId: 'DRV-412', workload: 92, risk: 'High' },
    { driverId: 'DRV-528', workload: 58, risk: 'Low' }
  ]);

  const isWithinRange = (date) => {
    const { start, end } = fairnessDateRange;
    if (!start && !end) return true;
    if (start && date < start) return false;
    if (end && date > end) return false;
    return true;
  };

  const filteredTrend = fairnessTrend.filter((item) => isWithinRange(item.date));
  const filteredDeviations = driverDeviationData.filter((item) => isWithinRange(item.date));
  const filteredAuditLog = auditLogEntries.filter((item) => isWithinRange(item.timestamp.split(' ')[0]));

  const averageFairness = filteredTrend.length
    ? Math.round(filteredTrend.reduce((sum, item) => sum + item.score, 0) / filteredTrend.length)
    : 0;

  const deviationsWithStatus = filteredDeviations.map((item) => {
    const deviation = Math.round(((item.todayLoad - item.avgLoad) / item.avgLoad) * 100);
    const absDeviation = Math.abs(deviation);
    const status = absDeviation <= 8 ? 'Balanced' : absDeviation <= 15 ? 'High' : 'Critical';
    return { ...item, deviation, status };
  });

  const maxDeviation = deviationsWithStatus.length
    ? Math.max(...deviationsWithStatus.map((item) => Math.abs(item.deviation)))
    : 0;

  const driversOverThreshold = deviationsWithStatus.filter((item) => Math.abs(item.deviation) > 15).length;
  const complianceStatus = driversOverThreshold === 0 && maxDeviation <= 15
    ? 'Green'
    : driversOverThreshold <= 2
      ? 'Yellow'
      : 'Red';

  const trendScores = filteredTrend.map((item) => item.score);
  const trendMin = trendScores.length ? Math.min(...trendScores) : 0;
  const trendMax = trendScores.length ? Math.max(...trendScores) : 100;
  const trendRange = Math.max(5, trendMax - trendMin);
  
  // Fixed SVG path generation for proper line chart
  const chartWidth = 500;
  const chartHeight = 200;
  const padding = 40;
  const plotWidth = chartWidth - padding * 2;
  const plotHeight = chartHeight - padding * 2;
  
  const trendPoints = filteredTrend
    .map((item, index) => {
      const x = padding + (index / Math.max(1, filteredTrend.length - 1)) * plotWidth;
      const y = chartHeight - padding - (((item.score - trendMin) / Math.max(1, trendRange)) * plotHeight);
      return `${x},${y}`;
    })
    .join(' ');

  const lastThreeTrend = filteredTrend.slice(-3);
  const trendDelta = lastThreeTrend.length >= 2
    ? lastThreeTrend[lastThreeTrend.length - 1].score - lastThreeTrend[0].score
    : 0;

  const todayLoads = deviationsWithStatus.map((item) => item.todayLoad).sort((a, b) => a - b);
  const minLoad = todayLoads.length ? todayLoads[0] : 0;
  const maxLoadValue = todayLoads.length ? todayLoads[todayLoads.length - 1] : 0;
  const medianLoad = todayLoads.length
    ? todayLoads.length % 2 === 0
      ? Math.round((todayLoads[todayLoads.length / 2 - 1] + todayLoads[todayLoads.length / 2]) / 2)
      : todayLoads[Math.floor(todayLoads.length / 2)]
    : 0;

  const [simulationOrderVolume, setSimulationOrderVolume] = useState(0);
  const [simulationBadWeather, setSimulationBadWeather] = useState(false);
  const [simulationDriverAbsent, setSimulationDriverAbsent] = useState(false);
  const [simulationPolicyStrictness, setSimulationPolicyStrictness] = useState('Medium');
  const [simulationHasRun, setSimulationHasRun] = useState(false);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [scenarioHistory, setScenarioHistory] = useState([
    { timestamp: '10:42', scenario: 'Driver Absent', fairnessFrom: 94, fairnessTo: 86 },
    { timestamp: '09:15', scenario: 'Order Volume +30%', fairnessFrom: 92, fairnessTo: 94 },
    { timestamp: '08:30', scenario: 'Bad Weather + High Policy', fairnessFrom: 90, fairnessTo: 92 }
  ]);

  const baselineKPIs = {
    fairnessScore: 94,
    activeDrivers: 12,
    avgWorkload: 68
  };

  const calculateSimulatedFairness = () => {
    let delta = baselineKPIs.fairnessScore;
    if (simulationOrderVolume > 0) delta -= simulationOrderVolume * 0.12;
    if (simulationBadWeather) delta -= 5;
    if (simulationDriverAbsent) delta -= 10;
    if (simulationPolicyStrictness === 'High') delta -= 4;
    if (simulationPolicyStrictness === 'Low') delta += 2;
    return Math.max(45, Math.min(98, Math.round(delta)));
  };

  const calculateSimulatedWorkload = () => {
    let workloadDelta = simulationOrderVolume * 0.5;
    if (simulationBadWeather) workloadDelta += 8;
    if (simulationDriverAbsent) workloadDelta += 15;
    return Math.round(baselineKPIs.avgWorkload + workloadDelta);
  };

  const simulatedFairness = calculateSimulatedFairness();
  const simulatedWorkload = calculateSimulatedWorkload();
  const simulatedActiveDrivers = simulationDriverAbsent ? baselineKPIs.activeDrivers - 1 : baselineKPIs.activeDrivers;
  const fairnessChange = simulatedFairness - baselineKPIs.fairnessScore;

  const handleRunSimulation = () => {
    setSimulationHasRun(true);
    const scenario = [
      simulationOrderVolume > 0 ? `Order Volume +${simulationOrderVolume}%` : null,
      simulationBadWeather ? 'Bad Weather' : null,
      simulationDriverAbsent ? 'Driver Absent' : null,
      simulationPolicyStrictness !== 'Medium' ? `Policy: ${simulationPolicyStrictness}` : null
    ].filter(Boolean).join(' + ') || 'No Changes';
    
    const now = new Date();
    const timestamp = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    
    setScenarioHistory(prev => [
      { timestamp, scenario, fairnessFrom: baselineKPIs.fairnessScore, fairnessTo: simulatedFairness },
      ...prev
    ]);
  };

  const handleResetSimulation = () => {
    setSimulationOrderVolume(0);
    setSimulationBadWeather(false);
    setSimulationDriverAbsent(false);
    setSimulationPolicyStrictness('Medium');
    setSimulationHasRun(false);
  };

  const workloadComparison = driverAssignments.map(driver => ({
    id: driver.id,
    baseline: driver.workload,
    simulated: Math.round(driver.workload + (simulationOrderVolume * 0.3 + (simulationBadWeather ? 5 : 0) + (simulationDriverAbsent ? 8 : 0)))
  }));

  const [platforms, setPlatforms] = useState([
    { id: 'uber', name: 'Uber', connected: true, lastSync: '2026-02-05 14:32:00' },
    { id: 'swiggy', name: 'Swiggy', connected: true, lastSync: '2026-02-05 14:30:00' },
    { id: 'rapido', name: 'Rapido', connected: false, lastSync: '2026-02-05 13:15:00' },
    { id: 'api', name: 'Generic API', connected: true, lastSync: '2026-02-05 14:35:00' }
  ]);
  const [selectedPlatform, setSelectedPlatform] = useState(null);
  const [showAddIntegration, setShowAddIntegration] = useState(false);
  const [integrationLogs, setIntegrationLogs] = useState([
    { timestamp: '10:42', platform: 'Swiggy', event: 'Order Received', status: 'Success' },
    { timestamp: '10:40', platform: 'Uber', event: 'Route Assigned', status: 'Success' },
    { timestamp: '10:35', platform: 'Generic API', event: 'Connection Test', status: 'Success' },
    { timestamp: '10:30', platform: 'Rapido', event: 'Connection Failed', status: 'Failed' },
    { timestamp: '10:25', platform: 'Swiggy', event: 'Order Received', status: 'Success' }
  ]);
  const [incomingRequest] = useState({
    order_id: 'R102',
    packages: 42,
    distance: 6.2,
    pickup: 'Warehouse A, Anna Salai, Chennai',
    dropoff: '456 T. Nagar, Suite 200, Chennai'
  });
  const [outgoingResponse] = useState({
    assigned_driver: 'DRV-101',
    driver_name: 'John Smith',
    fairness_score: 94,
    explanation: 'Assigned due to lower workload yesterday and minimal burnout risk.'
  });
  const [integrationMetrics] = useState({
    requestsToday: 156,
    successfulAssignments: 152,
    avgResponseTime: 245
  });
  const [latestAssignment] = useState({
    driverId: 'DRV-101',
    routeId: 'RT-102',
    fairnessScore: 94,
    explanation: 'Assigned due to lower workload and closest proximity to pickup location.'
  });

  const togglePlatformConnection = (platformId) => {
    setPlatforms(prev =>
      prev.map(p =>
        p.id === platformId
          ? {
              ...p,
              connected: !p.connected,
              lastSync: new Date().toISOString().slice(0, 19).replace('T', ' ')
            }
          : p
      )
    );
    const platform = platforms.find(p => p.id === platformId);
    setIntegrationLogs(prev => [
      {
        timestamp: new Date().toLocaleTimeString('en-US', { hour12: false }).slice(0, 5),
        platform: platform.name,
        event: !platform.connected ? 'Connected' : 'Disconnected',
        status: 'Success'
      },
      ...prev
    ]);
  };

  const testConnection = (platformId) => {
    const platform = platforms.find(p => p.id === platformId);
    setIntegrationLogs(prev => [
      {
        timestamp: new Date().toLocaleTimeString('en-US', { hour12: false }).slice(0, 5),
        platform: platform.name,
        event: 'Connection Test',
        status: 'Success'
      },
      ...prev
    ]);
  };

  const handleSendRequest = () => {
    const platform = selectedPlatform ? platforms.find(p => p.id === selectedPlatform) : platforms[0];
    setIntegrationLogs(prev => [
      {
        timestamp: new Date().toLocaleTimeString('en-US', { hour12: false }).slice(0, 5),
        platform: platform.name,
        event: 'Assignment Request',
        status: 'Success'
      },
      ...prev
    ]);
  };


  const simulationImpactMessage = `Fairness changes from ${baselineKPIs.fairnessScore}% → ${simulatedFairness}% due to ${
    simulationOrderVolume > 0 ? `increased order volume (${simulationOrderVolume}%) ` : ''
  }${simulationBadWeather ? 'bad weather ' : ''}${simulationDriverAbsent ? 'and reduced driver availability' : ''}`;

  useEffect(() => {
    loadPackages();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadPackages = async () => {
    try {
      setIsLoading(true);
      const data = await fetchPackages();
      setPackages(data);
      calculateStats(data);
    } catch (err) {
      console.error('Error loading packages:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const calculateStats = (packageList) => {
    const today = new Date().toISOString().split('T')[0];
    const totalCount = packageList.length;
    const todayCount = packageList.filter(pkg => 
      pkg.deliveryDate && pkg.deliveryDate.startsWith(today)
    ).length;
    const heavyCount = packageList.filter(pkg => pkg.totalWeight > 20).length;
    const apartmentCount = packageList.filter(pkg => pkg.buildingType === 'apartment').length;

    setStats({
      total: totalCount,
      today: todayCount,
      heavy: heavyCount,
      apartments: apartmentCount
    });
  };

  const handleAddPackage = async (formData) => {
    try {
      await createPackage(formData);
      loadPackages();
    } catch (err) {
      console.error('Error adding package:', err);
    }
  };

  const handleDeletePackage = async (packageId) => {
    try {
      await deletePackage(packageId);
      loadPackages();
    } catch (err) {
      console.error('Error deleting package:', err);
    }
  };

  const handleBulkUpload = async (packageList) => {
    try {
      for (const pkg of packageList) {
        await createPackage(pkg);
      }
      loadPackages();
    } catch (err) {
      console.error('Error uploading packages:', err);
    }
  };

  const handleRunDispatch = () => {
    setDispatchRunning(true);
    const nextScore = Math.min(98, Math.max(72, fairnessScore + (Math.random() * 6 - 2)));
    const updatedWorkload = workloadData.map(item => {
      const variance = Math.floor(Math.random() * 12) - 5;
      const workload = Math.min(95, Math.max(35, item.workload + variance));
      const level = workload > 85 ? 'overload' : workload > 70 ? 'heavy' : 'normal';
      return { ...item, workload, level };
    });

    setTimeout(() => {
      setFairnessScore(nextScore);
      setWorkloadData(updatedWorkload);
      setDispatchRunning(false);
    }, 600);
  };

  const sidebarVariants = {
    open: { x: 0, opacity: 1 },
    closed: { x: -280, opacity: 0 }
  };

  const contentVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5 }
    }
  };

  // Show profile page
  if (activeTab === 'profile') {
    return <Profile user={user} onLogout={onLogout} onBack={() => setActiveTab('overview')} />;
  }

  return (
    <div className="dashboard-container">
      {/* Sidebar */}
      <motion.aside
        className="sidebar glass-heavy"
        animate={sidebarOpen ? 'open' : 'closed'}
        variants={sidebarVariants}
      >
        <div className="sidebar-header">
          <div className="logo">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
            </svg>
            <span>Fair Dispatch</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          <motion.button
            className={`nav-item ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
            whileHover={{ x: 5 }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-3m0 0l7-4 7 4M5 9v10a1 1 0 001 1h12a1 1 0 001-1V9m-9 4l4-2m0 0l4-2" />
            </svg>
            <span>Dashboard</span>
          </motion.button>

          <motion.button
            className={`nav-item ${activeTab === 'add' ? 'active' : ''}`}
            onClick={() => setActiveTab('add')}
            whileHover={{ x: 5 }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span>Add Package</span>
          </motion.button>

          <motion.button
            className={`nav-item ${activeTab === 'list' ? 'active' : ''}`}
            onClick={() => setActiveTab('list')}
            whileHover={{ x: 5 }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
            </svg>
            <span>Package List</span>
          </motion.button>

          <motion.button
            className={`nav-item ${activeTab === 'bulk' ? 'active' : ''}`}
            onClick={() => setActiveTab('bulk')}
            whileHover={{ x: 5 }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
            <span>Bulk Upload</span>
          </motion.button>

          <motion.button
            className={`nav-item ${activeTab === 'route-assignments' ? 'active' : ''}`}
            onClick={() => setActiveTab('route-assignments')}
            whileHover={{ x: 5 }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A2 2 0 013 15.382V6.618a2 2 0 011.553-1.894L9 3m0 17l6-3m-6 3V3m6 14l5.447-2.724A2 2 0 0021 12.382V5.618a2 2 0 00-1.553-1.894L15 3m0 14V3m0 0L9 6" />
            </svg>
            <span>Route Assignments</span>
          </motion.button>

          <motion.button
            className={`nav-item ${activeTab === 'explainability' ? 'active' : ''}`}
            onClick={() => setActiveTab('explainability')}
            whileHover={{ x: 5 }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h8M8 14h4m-2 6l-4-4H5a2 2 0 01-2-2V7a2 2 0 012-2h14a2 2 0 012 2v5" />
            </svg>
            <span>Explainability</span>
          </motion.button>

          <motion.button
            className={`nav-item ${activeTab === 'fairness' ? 'active' : ''}`}
            onClick={() => setActiveTab('fairness')}
            whileHover={{ x: 5 }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.105 0-2 .895-2 2s.895 2 2 2 2-.895 2-2-.895-2-2-2zm0 0V4m0 12v4m8-8h-4M8 12H4" />
            </svg>
            <span>Fairness Audit</span>
          </motion.button>

          <motion.button
            className={`nav-item ${activeTab === 'simulation' ? 'active' : ''}`}
            onClick={() => setActiveTab('simulation')}
            whileHover={{ x: 5 }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6l4 2M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span>Simulation</span>
          </motion.button>

          <motion.button
            className={`nav-item ${activeTab === 'integration' ? 'active' : ''}`}
            onClick={() => setActiveTab('integration')}
            whileHover={{ x: 5 }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V7a2 2 0 00-2-2h-6M4 11v6a2 2 0 002 2h6m-6-8h14M10 3l-4 4 4 4m4 10l4-4-4-4" />
            </svg>
            <span>Integration</span>
          </motion.button>

          <motion.button
            className={`nav-item ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveTab('settings')}
            whileHover={{ x: 5 }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4-1.79-4-4-4zm9 4a7.98 7.98 0 00-.39-2.47l2.12-1.65-2-3.46-2.49.97a8.2 8.2 0 00-4.28-2.47L12 2 10.04 3.92a8.2 8.2 0 00-4.28 2.47l-2.49-.97-2 3.46 2.12 1.65A7.98 7.98 0 003 12c0 .85.14 1.67.39 2.47l-2.12 1.65 2 3.46 2.49-.97a8.2 8.2 0 004.28 2.47L12 22l1.96-1.92a8.2 8.2 0 004.28-2.47l2.49.97 2-3.46-2.12-1.65c.25-.8.39-1.62.39-2.47z" />
            </svg>
            <span>Settings</span>
          </motion.button>
        </nav>

        <div className="sidebar-footer">
          <div className="user-info">
            <div className="user-avatar">{user.name.charAt(0)}</div>
            <div className="user-details">
              <p className="user-name">{user.name}</p>
              <p className="user-email">{user.email}</p>
            </div>
          </div>
          <motion.button
            className="logout-button"
            onClick={onLogout}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            <span>Logout</span>
          </motion.button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="dashboard-main">
        {/* Header */}
        <div className="dashboard-header glass">
          <div className="header-content">
            <button
              className="toggle-sidebar-btn"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <h1 className="header-title glow-text">Fair Dispatch – Package Management</h1>
          </div>
          <div className="header-actions">
            <div className="profile-icon" onClick={() => setActiveTab('profile')} style={{ cursor: 'pointer' }} title="View Profile">{user.name.charAt(0)}</div>
          </div>
        </div>

        {/* Content Area */}
        <motion.div
          className="dashboard-content"
          variants={contentVariants}
          initial="hidden"
          animate="visible"
          key={activeTab}
        >
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="overview-section">
              <h2 className="section-title">Dashboard Overview</h2>
              <div className="stats-grid">
                <StatCard
                  title="Total Packages"
                  value={stats.total}
                  icon="📦"
                />
                <StatCard
                  title="Today's Deliveries"
                  value={stats.today}
                  icon="🚚"
                />
                <StatCard
                  title="Heavy Packages"
                  value={stats.heavy}
                  icon="⚖️"
                />
                <StatCard
                  title="Apartment Deliveries"
                  value={stats.apartments}
                  icon="🏢"
                />
              </div>

              <div className="fairness-section">
                <div className="fairness-hero-wrapper">
                  <AnimatedRing value={fairnessScore} />
                  <motion.button
                    className="primary-action-btn"
                    onClick={handleRunDispatch}
                    disabled={dispatchRunning}
                    whileHover={{ scale: dispatchRunning ? 1 : 1.02 }}
                    whileTap={{ scale: dispatchRunning ? 1 : 0.98 }}
                  >
                    {dispatchRunning ? 'Running Dispatch...' : 'Run Fair Dispatch'}
                  </motion.button>
                </div>

                <div className="kpi-grid">
                  {kpiMetrics.map((metric) => (
                    <KpiMetricCard
                      key={metric.label}
                      icon={metric.icon}
                      label={metric.label}
                      value={metric.value}
                    />
                  ))}
                </div>

                <div className="fairness-columns">
                  <div className="workload-card glass">
                    <div className="workload-header">
                      <h3>Driver Workload Comparison</h3>
                      <div className="workload-legend">
                        <span className="legend-item"><span className="legend-dot legend-normal"></span>Normal</span>
                        <span className="legend-item"><span className="legend-dot legend-heavy"></span>Heavy</span>
                        <span className="legend-item"><span className="legend-dot legend-overload"></span>Overload</span>
                      </div>
                    </div>
                    <div className="workload-chart">
                      {workloadData.map((item) => (
                        <WorkloadBar key={item.driver} item={item} />
                      ))}
                    </div>
                  </div>

                  <div className="assignment-card glass">
                    <h3>Driver Assignment List</h3>
                    <div className="assignment-table">
                      <div className="assignment-row assignment-header">
                        <span>Driver</span>
                        <span>Route</span>
                        <span>Workload</span>
                        <span>Risk</span>
                        <span>Fairness</span>
                        <span></span>
                      </div>
                      {driverAssignments.map((driver) => (
                        <div key={driver.id} className="assignment-row">
                          <span>{driver.name} <small>({driver.id})</small></span>
                          <span>{driver.route}</span>
                          <span>{driver.workload}</span>
                          <span className={`risk-chip risk-${driver.risk}`}></span>
                          <span className={`fairness-chip fairness-${driver.fairness.toLowerCase()}`}>{driver.fairness}</span>
                          <button
                            className="explain-btn"
                            onClick={() => setExpandedDriver(expandedDriver === driver.id ? null : driver.id)}
                          >
                            {expandedDriver === driver.id ? 'Hide Explanation' : 'View Explanation'}
                          </button>
                          {expandedDriver === driver.id && (
                            <div className="explain-panel">
                              This route was assigned because the driver had lower workload yesterday and the route has fewer apartment deliveries.
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="simulation-alerts">
                  <div className="simulation-card glass">
                    <h3>What-If Simulation</h3>
                    <div className="simulation-grid">
                      <label>
                        Order Volume
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={orderVolume}
                          onChange={(e) => setOrderVolume(Number(e.target.value))}
                        />
                        <span className="range-value">{orderVolume}%</span>
                      </label>
                      <label className="toggle-row">
                        <input
                          type="checkbox"
                          checked={badWeather}
                          onChange={(e) => setBadWeather(e.target.checked)}
                        />
                        Bad Weather
                      </label>
                      <label className="toggle-row">
                        <input
                          type="checkbox"
                          checked={driverAbsent}
                          onChange={(e) => setDriverAbsent(e.target.checked)}
                        />
                        Driver Absent
                      </label>
                      <label>
                        Policy Strictness
                        <select value={policyStrictness} onChange={(e) => setPolicyStrictness(e.target.value)}>
                          <option>Lenient</option>
                          <option>Balanced</option>
                          <option>Strict</option>
                        </select>
                      </label>
                    </div>
                    <motion.button
                      className="secondary-action-btn"
                      onClick={handleRunSimulation}
                      disabled={simulationRunning}
                      whileHover={{ scale: simulationRunning ? 1 : 1.02 }}
                      whileTap={{ scale: simulationRunning ? 1 : 0.98 }}
                    >
                      {simulationRunning ? 'Running Simulation...' : 'Run Simulation'}
                    </motion.button>
                    <div className="simulation-text">{simulationText}</div>
                  </div>

                  <div className="alerts-card glass">
                    <h3>Alerts</h3>
                    <div className="alert-item alert-warning">Driver nearing burnout: Sarah Lee (DRV-412)</div>
                    <div className="alert-item alert-danger">Unusually heavy route detected: RT-31</div>
                    <div className="alert-item alert-success">Fairness stable across all routes</div>
                  </div>
                </div>
              </div>

              <div className="recent-packages">
                <h3 className="section-subtitle">Recent Packages</h3>
                {isLoading ? (
                  <div className="loading-spinner"></div>
                ) : (
                  <div className="packages-preview">
                    {packages.slice(0, 5).map(pkg => (
                      <motion.div
                        key={pkg.id}
                        className="package-preview-card glass"
                        whileHover={{ y: -2 }}
                      >
                        <div className="preview-header">
                          <span className="package-id">{pkg.id}</span>
                          <span className={`status-badge status-${pkg.status?.toLowerCase()}`}>
                            {pkg.status}
                          </span>
                        </div>
                        <p className="preview-info">
                          {pkg.pickupLocation} → {pkg.dropLocation}
                        </p>
                        <p className="preview-weight">{pkg.totalWeight} kg</p>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Add Package Tab */}
          {activeTab === 'add' && (
            <div className="add-package-section">
              <h2 className="section-title">Add New Package</h2>
              <PackageForm onSubmit={handleAddPackage} />
            </div>
          )}

          {/* Package List Tab */}
          {activeTab === 'list' && (
            <div className="list-section">
              <h2 className="section-title">Package List</h2>
              <PackageTable 
                packages={packages} 
                isLoading={isLoading}
                onDelete={handleDeletePackage}
              />
            </div>
          )}

          {/* Bulk Upload Tab */}
          {activeTab === 'bulk' && (
            <div className="bulk-section">
              <h2 className="section-title">Bulk Upload</h2>
              <BulkUpload onUpload={handleBulkUpload} />
            </div>
          )}

          {activeTab === 'route-assignments' && (
            <div className="list-section">
              {/* Sticky Header with Actions */}
              <div className="route-header-sticky glass-heavy">
                <div className="route-header-left">
                  <h2 className="section-title">Route Assignments</h2>
                </div>
                <div className="route-header-right">
                  <button className="icon-btn" title="Refresh">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                  </button>
                  <button className="icon-btn" title="Filter">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                    </svg>
                  </button>
                  <button className="icon-btn" title="Export CSV">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </button>
                </div>
              </div>

              {/* KPI Pills */}
              <div className="route-kpi-grid">
                <motion.div className="route-kpi-pill glass" whileHover={{ y: -2 }}>
                  <div className="kpi-label">Total Routes Today</div>
                  <motion.div className="kpi-number" key={driverAssignments.length}>
                    {driverAssignments.length}
                  </motion.div>
                </motion.div>
                <motion.div className="route-kpi-pill glass" whileHover={{ y: -2 }}>
                  <div className="kpi-label">Balanced Routes</div>
                  <motion.div className="kpi-number" key={driverAssignments.filter(d => d.fairness === 'Balanced').length}>
                    {driverAssignments.filter(d => d.fairness === 'Balanced').length}
                  </motion.div>
                </motion.div>
                <motion.div className="route-kpi-pill glass" whileHover={{ y: -2 }}>
                  <div className="kpi-label">Heavy Routes</div>
                  <motion.div className="kpi-number" key={driverAssignments.filter(d => d.fairness === 'Heavy').length}>
                    {driverAssignments.filter(d => d.fairness === 'Heavy').length}
                  </motion.div>
                </motion.div>
                <motion.div className="route-kpi-pill glass" whileHover={{ y: -2 }}>
                  <div className="kpi-label">Overloaded Drivers</div>
                  <motion.div className="kpi-number" key={driverAssignments.filter(d => d.risk === 'red').length}>
                    {driverAssignments.filter(d => d.risk === 'red').length}
                  </motion.div>
                </motion.div>
              </div>

              {/* Filter Bar */}
              <div className="route-filter-bar glass">
                <div className="filter-group">
                  <label>Driver Status</label>
                  <select value={assignmentFilter} onChange={(e) => setAssignmentFilter(e.target.value)}>
                    <option value="all">All</option>
                    <option value="normal">Normal</option>
                    <option value="burnout">Burnout Risk</option>
                  </select>
                </div>
                <div className="filter-group">
                  <label>Route Type</label>
                  <select>
                    <option>All Types</option>
                    <option>Heavy</option>
                    <option>Light</option>
                  </select>
                </div>
                <div className="filter-group">
                  <label>Weather</label>
                  <select>
                    <option>All</option>
                    <option>Clear</option>
                    <option>Rain</option>
                  </select>
                </div>
                <div className="filter-group">
                  <label>Search Driver ID</label>
                  <input 
                    type="text" 
                    placeholder="e.g., DRV-101"
                    value={assignmentSearch}
                    onChange={(e) => setAssignmentSearch(e.target.value)}
                  />
                </div>
              </div>

              {/* Assignment Cards */}
              <div className="route-assignments-list">
                {driverAssignments
                  .filter(driver => {
                    if (assignmentFilter === 'normal' && driver.risk === 'red') return false;
                    if (assignmentFilter === 'burnout' && driver.risk !== 'red') return false;
                    if (assignmentSearch && !driver.id.toLowerCase().includes(assignmentSearch.toLowerCase())) return false;
                    return true;
                  })
                  .map((driver) => (
                    <motion.div 
                      key={driver.id} 
                      className="assignment-expanded-card glass"
                      whileHover={{ y: -2 }}
                      layout
                    >
                      <div className="assignment-main-row">
                        <div className="assignment-left">
                          <div className="driver-info">
                            <h4>{driver.name}</h4>
                            <span className="driver-id">{driver.id}</span>
                            <span className={`exp-badge ${driver.workload > 75 ? 'experienced' : 'new'}`}>
                              {driver.workload > 75 ? 'Experienced' : 'New'}
                            </span>
                          </div>
                          <div className={`risk-indicator risk-${driver.risk}`} title={`Risk: ${driver.risk}`} />
                        </div>

                        <div className="assignment-center">
                          <div className="route-detail">
                            <span className="detail-label">Route</span>
                            <span className="detail-value">{driver.route}</span>
                          </div>
                          <div className="route-detail">
                            <span className="detail-label">Distance</span>
                            <span className="detail-value">12.5 km</span>
                          </div>
                          <div className="route-detail">
                            <span className="detail-label">Packages</span>
                            <span className="detail-value">8</span>
                          </div>
                          <div className="area-badges">
                            <span className="area-badge">🏠 5</span>
                            <span className="area-badge">🏢 3</span>
                            <span className="weather-badge">☀️ Clear</span>
                          </div>
                        </div>

                        <div className="assignment-right">
                          <div className="workload-score-section">
                            <span className="workload-number">{driver.workload}%</span>
                            <div className="workload-bar">
                              <motion.div 
                                className={`workload-fill workload-${driver.workload > 85 ? 'overload' : driver.workload > 70 ? 'heavy' : 'normal'}`}
                                initial={{ width: 0 }}
                                animate={{ width: `${driver.workload}%` }}
                                transition={{ duration: 0.6 }}
                              />
                            </div>
                          </div>
                          <span className={`fairness-status-chip fairness-${driver.fairness.toLowerCase()}`}>
                            {driver.fairness}
                          </span>
                        </div>
                      </div>

                      <div className="assignment-actions">
                        <button 
                          className="action-btn action-explain"
                          onClick={() => setExpandedExplanation(expandedExplanation === driver.id ? null : driver.id)}
                        >
                          {expandedExplanation === driver.id ? 'Hide Explanation' : 'View Explanation'}
                        </button>
                        <button 
                          className="action-btn action-reassign"
                          onClick={() => setShowReassignModal(driver.id)}
                        >
                          Reassign
                        </button>
                      </div>

                      {/* Explanation Panel */}
                      {expandedExplanation === driver.id && (
                        <motion.div 
                          className="explanation-panel"
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                        >
                          <p className="explanation-text">
                            This route was assigned because the driver had lower workload yesterday, route difficulty is low, and burnout risk is minimal. The route's {driver.workload > 70 ? 'challenging' : 'straightforward'} nature matches their experience level.
                          </p>
                          <div className="factors-grid">
                            <div className="factor">
                              <span className="factor-label">Past Workload</span>
                              <span className="factor-value">65%</span>
                            </div>
                            <div className="factor">
                              <span className="factor-label">Distance</span>
                              <span className="factor-value">12.5 km</span>
                            </div>
                            <div className="factor">
                              <span className="factor-label">Route Difficulty</span>
                              <span className="factor-value">{driver.workload > 75 ? 'Hard' : 'Easy'}</span>
                            </div>
                            <div className="factor">
                              <span className="factor-label">Burnout Risk</span>
                              <span className="factor-value">{driver.risk === 'red' ? 'High' : driver.risk === 'yellow' ? 'Medium' : 'Low'}</span>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </motion.div>
                  ))}
              </div>

              {/* Reassign Modal */}
              {showReassignModal && (
                <motion.div 
                  className="modal-overlay"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  onClick={() => setShowReassignModal(null)}
                >
                  <motion.div 
                    className="modal-content glass-heavy"
                    onClick={(e) => e.stopPropagation()}
                    initial={{ scale: 0.9 }}
                    animate={{ scale: 1 }}
                  >
                    <h3>Reassign Route</h3>
                    <p className="modal-warning">
                      ⚠️ Reassigning this route will reduce fairness score from 94% → 81%
                    </p>
                    <div className="modal-form">
                      <label>Select Driver</label>
                      <select value={reassignDriver} onChange={(e) => setReassignDriver(e.target.value)}>
                        <option value="">Choose a driver...</option>
                        {driverAssignments
                          .filter(d => d.id !== showReassignModal)
                          .map(d => (
                            <option key={d.id} value={d.id}>{d.name} ({d.id})</option>
                          ))}
                      </select>
                    </div>
                    <div className="modal-actions">
                      <button 
                        className="btn-cancel"
                        onClick={() => setShowReassignModal(null)}
                      >
                        Cancel
                      </button>
                      <motion.button 
                        className="btn-confirm"
                        onClick={() => {
                          setShowReassignModal(null);
                          setReassignDriver('');
                          setFairnessScore(Math.max(55, fairnessScore - 13));
                        }}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        Confirm Reassignment
                      </motion.button>
                    </div>
                  </motion.div>
                </motion.div>
              )}

              {/* Workload Distribution Chart */}
              <div className="route-side-panel glass">
                <h3>Route Load Distribution</h3>
                <div className="workload-distribution">
                  {driverAssignments.map((driver) => (
                    <div key={driver.id} className="distribution-row">
                      <span className="dist-label">{driver.id}</span>
                      <div className="dist-bar-container">
                        <motion.div 
                          className={`dist-bar workload-${driver.workload > 85 ? 'overload' : driver.workload > 70 ? 'heavy' : 'normal'}`}
                          initial={{ width: 0 }}
                          animate={{ width: `${driver.workload}%` }}
                          transition={{ duration: 0.8 }}
                        />
                      </div>
                      <span className="dist-value">{driver.workload}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'explainability' && (
            <div className="list-section">
              {/* Header */}
              <div className="explainability-header glass-heavy">
                <div className="explain-header-left">
                  <h2 className="section-title">Explainability Center</h2>
                  <p className="explain-subtitle">Transparent reasoning behind every driver–route assignment.</p>
                </div>
                <div className="explain-header-right">
                  <button className="icon-btn" title="Export Explanation">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </button>
                  <button className="icon-btn" title="Refresh">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                  </button>
                </div>
              </div>

              {/* Assignment Selector */}
              <div className="assignment-selector glass">
                <label>Select Driver / Route</label>
                <select value={selectedExplanation} onChange={(e) => setSelectedExplanation(Number(e.target.value))}>
                  {explanationsData.map((exp, idx) => (
                    <option key={idx} value={idx}>
                      {exp.driver} – Route {exp.route}
                    </option>
                  ))}
                </select>
              </div>

              {/* Main Explanation Card */}
              <motion.div 
                className="main-explanation-card glass"
                key={selectedExplanation}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                <h3>Assignment Explanation</h3>
                <p className="explanation-text">{explanationsData[selectedExplanation].explanation}</p>
              </motion.div>

              {/* Simple/Detailed Toggle */}
              <div className="explanation-toggle glass">
                <button 
                  className={explanationMode === 'simple' ? 'active' : ''}
                  onClick={() => setExplanationMode('simple')}
                >
                  Simple Explanation
                </button>
                <button 
                  className={explanationMode === 'detailed' ? 'active' : ''}
                  onClick={() => setExplanationMode('detailed')}
                >
                  Detailed Explanation
                </button>
              </div>

              {explanationMode === 'detailed' && (
                <motion.div 
                  className="detailed-formula glass"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                >
                  <h4>Scoring Logic</h4>
                  <div className="formula-text">
                    <p>Fairness Score =</p>
                    <p>0.3 × Burnout Risk</p>
                    <p>0.2 × Distance</p>
                    <p>0.2 × Workload</p>
                    <p>0.2 × Difficulty</p>
                    <p>0.1 × Weather</p>
                  </div>
                  <div className="calculated-score">
                    Final Score: <span>{explanationsData[selectedExplanation].fairnessScore}%</span>
                  </div>
                </motion.div>
              )}

              {/* Decision Factors Grid */}
              <div className="decision-factors-grid">
                {Object.entries(explanationsData[selectedExplanation].factors).map(([key, factor]) => (
                  <motion.div 
                    key={key}
                    className="factor-card glass"
                    whileHover={{ y: -4 }}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.4 }}
                  >
                    <div className="factor-header">
                      <h4>{key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}</h4>
                      <span className="factor-value">{factor.value}</span>
                    </div>
                    <div className="factor-impact">Impact: +{factor.impact}%</div>
                    <div className="factor-progress-bar">
                      <motion.div 
                        className="factor-progress-fill"
                        initial={{ width: 0 }}
                        animate={{ width: `${factor.score}%` }}
                        transition={{ duration: 1, delay: 0.2 }}
                        style={{ 
                          background: factor.score > 80 ? 'linear-gradient(90deg, #4caf50, #45a049)' : 
                                     factor.score > 60 ? 'linear-gradient(90deg, #ffc107, #ffb300)' : 
                                     'linear-gradient(90deg, #f44336, #e53935)'
                        }}
                      />
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Fairness Contribution Chart */}
              <div className="fairness-contribution-section">
                <div className="contribution-chart-card glass">
                  <h3>Fairness Score Contribution</h3>
                  <div className="contribution-bars">
                    {Object.entries(explanationsData[selectedExplanation].factors).map(([key, factor]) => (
                      <div key={key} className="contribution-bar-row">
                        <span className="contrib-label">
                          {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                        </span>
                        <div className="contrib-bar-track">
                          <motion.div 
                            className="contrib-bar-fill"
                            initial={{ width: 0 }}
                            animate={{ width: `${factor.impact * 3}%` }}
                            transition={{ duration: 0.8, delay: 0.1 }}
                          />
                        </div>
                        <span className="contrib-percent">{factor.impact}%</span>
                      </div>
                    ))}
                  </div>
                  <div className="final-fairness-score">
                    <span className="score-label">Final Fairness Score:</span>
                    <motion.span 
                      className="score-value"
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ duration: 0.6, delay: 0.5 }}
                    >
                      {explanationsData[selectedExplanation].fairnessScore}%
                    </motion.span>
                  </div>
                </div>

                {/* Driver History Context */}
                <div className="driver-history-card glass">
                  <h3>Driver Last 5 Days</h3>
                  <div className="history-timeline">
                    {explanationsData[selectedExplanation].history.map((load, idx) => (
                      <div key={idx} className="timeline-item">
                        <div className="timeline-day">Day {idx + 1}</div>
                        <div className={`timeline-badge badge-${load.toLowerCase()}`}>
                          {load}
                        </div>
                      </div>
                    ))}
                  </div>
                  <p className="history-insight">
                    Driver was given {explanationsData[selectedExplanation].factors.pastWorkload.value.toLowerCase()} route today due to {explanationsData[selectedExplanation].history.filter(h => h === 'Heavy').length > 2 ? 'heavy' : 'balanced'} workload in previous days.
                  </p>
                </div>
              </div>

              {/* Fairness Compliance Card */}
              <div className="compliance-card glass">
                <div className="compliance-header">
                  <h3>Fairness Compliance</h3>
                  <div className="compliance-indicator compliance-green">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                </div>
                <p className="compliance-text">
                  No driver exceeds acceptable workload deviation. All assignments meet fairness criteria.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'fairness' && (
            <div className="list-section">
              <div className="explainability-header glass-heavy">
                <div className="explain-header-left">
                  <h2 className="section-title">Fairness Audit</h2>
                  <p className="explain-subtitle">Historical fairness performance and compliance monitoring.</p>
                </div>
                <div className="explain-header-right">
                  <motion.button
                    className="secondary-action-btn"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    Export Report
                  </motion.button>
                  <div className="filter-group">
                    <label>Date Range</label>
                    <div className="date-range-inputs">
                      <input
                        type="date"
                        value={fairnessDateRange.start}
                        onChange={(e) => setFairnessDateRange((prev) => ({ ...prev, start: e.target.value }))}
                      />
                      <input
                        type="date"
                        value={fairnessDateRange.end}
                        onChange={(e) => setFairnessDateRange((prev) => ({ ...prev, end: e.target.value }))}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="stats-grid">
                <KpiMetricCard icon="📈" label="Average Fairness Score" value={averageFairness} />
                <KpiMetricCard icon="📊" label="Max Workload Deviation" value={maxDeviation} />
                <KpiMetricCard icon="⚠️" label="Drivers Over Threshold" value={driversOverThreshold} />
                <motion.div className="kpi-card glass" whileHover={{ y: -2 }}>
                  <div className="kpi-icon">✅</div>
                  <div className="kpi-label">Compliance Status</div>
                  <div className={`fairness-status-chip fairness-${
                    complianceStatus === 'Green'
                      ? 'balanced'
                      : complianceStatus === 'Yellow'
                        ? 'heavy'
                        : 'overloaded'
                  }`}>
                    {complianceStatus}
                  </div>
                </motion.div>
              </div>

              <div className="assignment-card glass">
                <h3>Fairness Score Over Time</h3>
                <div className="fairness-chart-container">
                  <svg width="500" height="200" className="fairness-line-chart">
                    {/* Grid lines */}
                    <line x1="40" y1="160" x2="500" y2="160" stroke="rgba(0, 217, 255, 0.1)" strokeWidth="1" />
                    <line x1="40" y1="120" x2="500" y2="120" stroke="rgba(0, 217, 255, 0.1)" strokeWidth="1" />
                    <line x1="40" y1="80" x2="500" y2="80" stroke="rgba(0, 217, 255, 0.1)" strokeWidth="1" />
                    <line x1="40" y1="40" x2="500" y2="40" stroke="rgba(0, 217, 255, 0.1)" strokeWidth="1" />
                    
                    {/* Y axis labels */}
                    <text x="25" y="165" fontSize="12" fill="rgba(255, 255, 255, 0.5)">{trendMin}%</text>
                    <text x="15" y="125" fontSize="12" fill="rgba(255, 255, 255, 0.5)">{Math.round(trendMin + trendRange * 0.33)}%</text>
                    <text x="15" y="85" fontSize="12" fill="rgba(255, 255, 255, 0.5)">{Math.round(trendMin + trendRange * 0.66)}%</text>
                    <text x="25" y="45" fontSize="12" fill="rgba(255, 255, 255, 0.5)">{trendMax}%</text>
                    
                    {/* X axis labels */}
                    {filteredTrend.map((item, index) => (
                      <text
                        key={index}
                        x={40 + (index / Math.max(1, filteredTrend.length - 1)) * (500 - 80)}
                        y="185"
                        fontSize="12"
                        fill="rgba(255, 255, 255, 0.5)"
                        textAnchor="middle"
                      >
                        {item.day}
                      </text>
                    ))}
                    
                    {/* Polyline */}
                    <motion.polyline
                      points={trendPoints}
                      fill="none"
                      stroke="var(--color-teal)"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={{ pathLength: 0, opacity: 0 }}
                      animate={{ pathLength: 1, opacity: 1 }}
                      transition={{ duration: 1.5, ease: 'easeInOut' }}
                    />
                    
                    {/* Data points */}
                    {filteredTrend.map((item, index) => {
                      const x = 40 + (index / Math.max(1, filteredTrend.length - 1)) * (500 - 80);
                      const y = 200 - 40 - (((item.score - trendMin) / Math.max(1, trendRange)) * (200 - 80));
                      return (
                        <motion.circle
                          key={index}
                          cx={x}
                          cy={y}
                          r="4"
                          fill="var(--color-teal)"
                          stroke="white"
                          strokeWidth="2"
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ duration: 0.6, delay: 0.2 + index * 0.1 }}
                        />
                      );
                    })}
                  </svg>
                </div>
                <div className="explainability-header glass">
                  <p className="explain-subtitle">
                    Fairness {trendDelta >= 0 ? 'improved' : 'declined'} by {Math.abs(trendDelta)}% over last 3 days.
                  </p>
                </div>
              </div>

              <div className="assignment-card glass">
                <h3>Driver Deviation Table</h3>
                <div className="assignment-table">
                  <div className="assignment-row assignment-header">
                    <span>Driver ID</span>
                    <span>Avg Load</span>
                    <span>Today Load</span>
                    <span>Deviation %</span>
                    <span>Status</span>
                  </div>
                  {deviationsWithStatus.map((item) => (
                    <div key={item.driverId} className="assignment-row">
                      <span>{item.driverId}</span>
                      <span>{item.avgLoad}%</span>
                      <span>{item.todayLoad}%</span>
                      <span>{item.deviation > 0 ? '+' : ''}{item.deviation}%</span>
                      <span className={`fairness-status-chip fairness-${
                        item.status === 'Balanced'
                          ? 'balanced'
                          : item.status === 'High'
                            ? 'heavy'
                            : 'overloaded'
                      }`}>
                        {item.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="fairness-columns">
                <div className="workload-card glass">
                  <h3>Fairness Distribution</h3>
                  <div className="workload-chart">
                    <WorkloadBar item={{ driver: 'Min', workload: minLoad, level: 'normal' }} />
                    <WorkloadBar item={{ driver: 'Median', workload: medianLoad, level: 'heavy' }} />
                    <WorkloadBar item={{ driver: 'Max', workload: maxLoadValue, level: 'overload' }} />
                  </div>
                  <p className="fairness-hero-subtitle">No driver exceeds acceptable workload deviation.</p>
                </div>

                <div className="workload-card glass">
                  <h3>Burnout Risk vs Workload</h3>
                  <div className="workload-chart">
                    {burnoutCorrelation.map((item) => (
                      <div key={item.driverId} className="workload-bar-row">
                        <div className="workload-bar-label">{item.driverId}</div>
                        <div className="workload-bar-track">
                          <motion.div
                            className={`workload-bar-fill workload-${
                              item.workload > 85 ? 'overload' : item.workload > 70 ? 'heavy' : 'normal'
                            }`}
                            initial={{ width: 0 }}
                            animate={{ width: `${item.workload}%` }}
                            transition={{ duration: 0.8, ease: 'easeOut' }}
                          />
                        </div>
                        <div className="workload-bar-value">{item.risk}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="fairness-columns">
                <div className="alerts-card glass">
                  <h3>Audit Log</h3>
                  <div className="simulation-grid">
                    {filteredAuditLog.map((entry, index) => (
                      <div key={`${entry.timestamp}-${index}`} className="alert-item">
                        <strong>{entry.timestamp}</strong> {entry.action} → Fairness {entry.impactFrom}% → {entry.impactTo}%
                      </div>
                    ))}
                  </div>
                </div>

                <div className="compliance-card glass">
                  <div className="compliance-header">
                    <h3>Fairness Compliance</h3>
                    <div className="compliance-indicator compliance-green">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                  </div>
                  <p className="compliance-text">
                    No driver exceeds workload deviation threshold. All assignments meet ethical dispatch policy.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'simulation' && (
            <div className="list-section">
              {/* Header */}
              <div className="explainability-header glass-heavy">
                <div className="explain-header-left">
                  <h2 className="section-title">What-If Simulation</h2>
                  <p className="explain-subtitle">Simulate operational changes before applying them.</p>
                </div>
                <div className="explain-header-right">
                  <motion.button
                    className="secondary-action-btn"
                    onClick={handleResetSimulation}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    Reset Simulation
                  </motion.button>
                </div>
              </div>

              {/* Simulation Controls Panel */}
              <div className="simulation-card glass">
                <h3>Simulation Controls</h3>
                <div className="simulation-grid">
                  <div className="control-group">
                    <label>
                      Order Volume
                      <input
                        type="range"
                        min="0"
                        max="50"
                        value={simulationOrderVolume}
                        onChange={(e) => setSimulationOrderVolume(Number(e.target.value))}
                      />
                      <span className="range-value">{simulationOrderVolume}%</span>
                    </label>
                  </div>

                  <label className="toggle-row">
                    <input
                      type="checkbox"
                      checked={simulationBadWeather}
                      onChange={(e) => setSimulationBadWeather(e.target.checked)}
                    />
                    Bad Weather
                  </label>

                  <label className="toggle-row">
                    <input
                      type="checkbox"
                      checked={simulationDriverAbsent}
                      onChange={(e) => setSimulationDriverAbsent(e.target.checked)}
                    />
                    Driver Absent
                  </label>

                  <div className="control-group">
                    <label>
                      Policy Strictness
                      <select value={simulationPolicyStrictness} onChange={(e) => setSimulationPolicyStrictness(e.target.value)}>
                        <option>Low</option>
                        <option>Medium</option>
                        <option>High</option>
                      </select>
                    </label>
                  </div>
                </div>

                <motion.button
                  className="primary-action-btn"
                  onClick={handleRunSimulation}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Run Simulation
                </motion.button>
              </div>

              {simulationHasRun && (
                <>
                  {/* Baseline vs Simulated KPIs */}
                  <div className="simulation-comparison">
                    <div className="kpi-comparison glass">
                      <h4>Baseline</h4>
                      <div className="comparison-kpis">
                        <div className="comparison-item">
                          <span className="label">Fairness Score</span>
                          <span className="value">{baselineKPIs.fairnessScore}%</span>
                        </div>
                        <div className="comparison-item">
                          <span className="label">Active Drivers</span>
                          <span className="value">{baselineKPIs.activeDrivers}</span>
                        </div>
                        <div className="comparison-item">
                          <span className="label">Avg Workload</span>
                          <span className="value">{baselineKPIs.avgWorkload}%</span>
                        </div>
                      </div>
                    </div>

                    <div className="comparison-arrow glass">→</div>

                    <div className="kpi-comparison glass">
                      <h4>Simulated</h4>
                      <div className="comparison-kpis">
                        <div className="comparison-item">
                          <span className="label">Fairness Score</span>
                          <span className={`value ${fairnessChange < 0 ? 'negative' : 'positive'}`}>
                            {simulatedFairness}% {fairnessChange < 0 ? '↓' : '↑'} {Math.abs(fairnessChange)}%
                          </span>
                        </div>
                        <div className="comparison-item">
                          <span className="label">Active Drivers</span>
                          <span className="value">{simulatedActiveDrivers}</span>
                        </div>
                        <div className="comparison-item">
                          <span className="label">Avg Workload</span>
                          <span className="value">{simulatedWorkload}%</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Before vs After Workload Chart */}
                  <div className="assignment-card glass">
                    <h3>Driver Workload – Before vs After</h3>
                    <div className="workload-comparison-chart">
                      {workloadComparison.map((item) => (
                        <div key={item.id} className="workload-comparison-row">
                          <span className="driver-label">{item.id}</span>
                          <div className="bars-container">
                            <div className="bar-group">
                              <motion.div
                                className="bar baseline"
                                initial={{ width: 0 }}
                                animate={{ width: `${item.baseline}%` }}
                                transition={{ duration: 0.8 }}
                              />
                              <span className="bar-label">{item.baseline}%</span>
                            </div>
                            <div className="bar-group">
                              <motion.div
                                className={`bar simulated ${item.simulated > item.baseline ? 'increased' : 'decreased'}`}
                                initial={{ width: 0 }}
                                animate={{ width: `${item.simulated}%` }}
                                transition={{ duration: 0.8, delay: 0.1 }}
                              />
                              <span className="bar-label">{item.simulated}%</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Assignment Impact List */}
                  <div className="assignment-card glass">
                    <h3>Assignment Impact</h3>
                    <div className="assignment-table">
                      <div className="assignment-row assignment-header">
                        <span>Driver ID</span>
                        <span>Old Workload</span>
                        <span>New Workload</span>
                        <span>Status Change</span>
                      </div>
                      {workloadComparison.map((item) => {
                        const oldStatus = item.baseline > 85 ? 'Overload' : item.baseline > 70 ? 'Heavy' : 'Balanced';
                        const newStatus = item.simulated > 85 ? 'Overload' : item.simulated > 70 ? 'Heavy' : 'Balanced';
                        const isChanged = oldStatus !== newStatus;

                        return (
                          <div key={item.id} className="assignment-row">
                            <span>{item.id}</span>
                            <span>{item.baseline}%</span>
                            <span>{item.simulated}%</span>
                            <span className={`fairness-status-chip fairness-${newStatus.toLowerCase().replace(' ', '-')} ${isChanged ? 'changed' : ''}`}>
                              {oldStatus} → {newStatus}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Fairness Impact Message */}
                  <motion.div
                    className="fairness-impact-card glass"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                  >
                    <h3>Fairness Impact Summary</h3>
                    <p className="impact-text">{simulationImpactMessage}</p>
                  </motion.div>

                  {/* Apply Simulation Button */}
                  <div className="simulation-actions">
                    <motion.button
                      className="primary-action-btn"
                      onClick={() => setShowApplyModal(true)}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      Apply Changes
                    </motion.button>
                  </div>

                  {/* Apply Modal */}
                  {showApplyModal && (
                    <motion.div
                      className="modal-overlay"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      onClick={() => setShowApplyModal(false)}
                    >
                      <motion.div
                        className="modal-content glass-heavy"
                        onClick={(e) => e.stopPropagation()}
                        initial={{ scale: 0.9 }}
                        animate={{ scale: 1 }}
                      >
                        <h3>Apply Simulation</h3>
                        <p className="modal-text">
                          This action will apply simulated assignments to live dispatch. Fairness score will change from {baselineKPIs.fairnessScore}% to {simulatedFairness}%.
                        </p>
                        <div className="modal-actions">
                          <button className="btn-cancel" onClick={() => setShowApplyModal(false)}>
                            Cancel
                          </button>
                          <motion.button
                            className="btn-confirm"
                            onClick={() => {
                              setShowApplyModal(false);
                              setFairnessScore(simulatedFairness);
                              handleResetSimulation();
                            }}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                          >
                            Confirm
                          </motion.button>
                        </div>
                      </motion.div>
                    </motion.div>
                  )}
                </>
              )}

              {/* Scenario History */}
              <div className="alerts-card glass">
                <h3>Scenario History</h3>
                <div className="scenario-list">
                  {scenarioHistory.length > 0 ? (
                    scenarioHistory.map((entry, index) => (
                      <div key={index} className="scenario-entry">
                        <span className="scenario-time">{entry.timestamp}</span>
                        <span className="scenario-name">{entry.scenario}</span>
                        <span className="scenario-impact">
                          Fairness {entry.fairnessFrom}% → {entry.fairnessTo}% {entry.fairnessTo < entry.fairnessFrom ? '↓' : '↑'}
                        </span>
                      </div>
                    ))
                  ) : (
                    <p className="empty-state">No simulations run yet. Start by adjusting the controls above.</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'integration' && (
            <div className="list-section">
              {/* Header */}
              <div className="explainability-header glass-heavy">
                <div className="explain-header-left">
                  <h2 className="section-title">Platform Integrations</h2>
                  <p className="explain-subtitle">Connect Fair Dispatch with external delivery platforms.</p>
                </div>
                <div className="explain-header-right">
                  <motion.button
                    className="secondary-action-btn"
                    onClick={() => setShowAddIntegration(true)}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    + Add Integration
                  </motion.button>
                </div>
              </div>

              {/* Platform Cards */}
              <div className="integration-grid">
                {platforms.map((platform) => (
                  <motion.div
                    key={platform.id}
                    className="integration-card glass"
                    whileHover={{ y: -4 }}
                  >
                    <div className="platform-header">
                      <div className="platform-logo">{platform.name.charAt(0)}</div>
                      <h3>{platform.name}</h3>
                    </div>
                    <div className="platform-status">
                      <span className={`status-badge status-${platform.connected ? 'connected' : 'disconnected'}`}>
                        {platform.connected ? 'Connected' : 'Disconnected'}
                      </span>
                    </div>
                    <p className="last-sync">Last sync: {platform.lastSync}</p>
                    <div className="platform-actions">
                      <button
                        className="action-link"
                        onClick={() => setSelectedPlatform(platform.id)}
                      >
                        View Details
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Connection Details Panel */}
              {selectedPlatform && (
                <motion.div
                  className="connection-details glass"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                >
                  <div className="details-header">
                    <h3>Connection Details</h3>
                    <button className="close-btn" onClick={() => setSelectedPlatform(null)}>✕</button>
                  </div>
                  {platforms.find(p => p.id === selectedPlatform) && (
                    <div className="details-content">
                      <div className="detail-item">
                        <span className="detail-label">Platform Name</span>
                        <span className="detail-value">{platforms.find(p => p.id === selectedPlatform).name}</span>
                      </div>
                      <div className="detail-item">
                        <span className="detail-label">Connection Status</span>
                        <span className={`detail-value ${platforms.find(p => p.id === selectedPlatform).connected ? 'connected' : 'disconnected'}`}>
                          {platforms.find(p => p.id === selectedPlatform).connected ? 'Connected' : 'Disconnected'}
                        </span>
                      </div>
                      <div className="detail-item">
                        <span className="detail-label">API Endpoint</span>
                        <span className="detail-value">https://api.{selectedPlatform}.com/v1/dispatch</span>
                      </div>
                      <div className="detail-item">
                        <span className="detail-label">Auth Type</span>
                        <span className="detail-value">API Key</span>
                      </div>
                      <div className="detail-buttons">
                        <button
                          className="secondary-action-btn"
                          onClick={() => testConnection(selectedPlatform)}
                        >
                          Test Connection
                        </button>
                        <button
                          className="secondary-action-btn"
                          onClick={() => togglePlatformConnection(selectedPlatform)}
                        >
                          {platforms.find(p => p.id === selectedPlatform).connected ? 'Disconnect' : 'Connect'}
                        </button>
                      </div>
                    </div>
                  )}
                </motion.div>
              )}

              {/* Integration Metrics */}
              <div className="stats-grid">
                <KpiMetricCard icon="📤" label="Requests Today" value={integrationMetrics.requestsToday} />
                <KpiMetricCard icon="✅" label="Successful Assignments" value={integrationMetrics.successfulAssignments} />
                <KpiMetricCard icon="⚡" label="Avg Response Time (ms)" value={integrationMetrics.avgResponseTime} />
              </div>

              {/* Live API Simulation */}
              <div className="api-simulation glass">
                <h3>Live Dispatch API Simulation</h3>
                <div className="api-request-response">
                  <div className="api-section">
                    <h4>Incoming Request</h4>
                    <pre className="code-block">{JSON.stringify(incomingRequest, null, 2)}</pre>
                    <motion.button
                      className="primary-action-btn"
                      onClick={handleSendRequest}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      Send Request
                    </motion.button>
                  </div>

                  <div className="api-arrow">→</div>

                  <div className="api-section">
                    <h4>Outgoing Response</h4>
                    <pre className="code-block">{JSON.stringify(outgoingResponse, null, 2)}</pre>
                  </div>
                </div>
              </div>

              {/* Fair Dispatch Output Preview */}
              <div className="assignment-card glass">
                <h3>Latest Assignment Result</h3>
                <div className="assignment-result">
                  <div className="result-item">
                    <span className="result-label">Driver ID</span>
                    <span className="result-value">{latestAssignment.driverId}</span>
                  </div>
                  <div className="result-item">
                    <span className="result-label">Route ID</span>
                    <span className="result-value">{latestAssignment.routeId}</span>
                  </div>
                  <div className="result-item">
                    <span className="result-label">Fairness Score</span>
                    <span className="result-value">{latestAssignment.fairnessScore}%</span>
                  </div>
                  <div className="result-item">
                    <span className="result-label">Explanation</span>
                    <span className="result-value">{latestAssignment.explanation}</span>
                  </div>
                </div>
              </div>

              {/* Webhook / Event Log */}
              <div className="alerts-card glass">
                <h3>Integration Event Log</h3>
                <div className="assignment-table">
                  <div className="assignment-row assignment-header">
                    <span>Timestamp</span>
                    <span>Platform</span>
                    <span>Event</span>
                    <span>Status</span>
                  </div>
                  {integrationLogs.map((log, index) => (
                    <div key={index} className="assignment-row">
                      <span>{log.timestamp}</span>
                      <span>{log.platform}</span>
                      <span>{log.event}</span>
                      <span className={`status-badge status-${log.status.toLowerCase()}`}>
                        {log.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Add Integration Modal */}
              {showAddIntegration && (
                <motion.div
                  className="modal-overlay"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  onClick={() => setShowAddIntegration(false)}
                >
                  <motion.div
                    className="modal-content glass-heavy"
                    onClick={(e) => e.stopPropagation()}
                    initial={{ scale: 0.9 }}
                    animate={{ scale: 1 }}
                  >
                    <h3>Add New Integration</h3>
                    <p className="modal-text">
                      Connect Fair Dispatch to a new delivery platform to start receiving orders and assigning drivers automatically.
                    </p>
                    <div className="modal-form">
                      <label>Platform</label>
                      <select>
                        <option>Select a platform...</option>
                        <option>Dunzo</option>
                        <option>Grofers</option>
                        <option>Other</option>
                      </select>
                      <label>API Key</label>
                      <input type="password" placeholder="Enter API Key" />
                    </div>
                    <div className="modal-actions">
                      <button className="btn-cancel" onClick={() => setShowAddIntegration(false)}>
                        Cancel
                      </button>
                      <motion.button
                        className="btn-confirm"
                        onClick={() => {
                          setShowAddIntegration(false);
                          setIntegrationLogs(prev => [
                            {
                              timestamp: new Date().toLocaleTimeString('en-US', { hour12: false }).slice(0, 5),
                              platform: 'New Platform',
                              event: 'Integration Added',
                              status: 'Success'
                            },
                            ...prev
                          ]);
                        }}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        Add Integration
                      </motion.button>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="list-section">
              <h2 className="section-title">Settings</h2>
              <div className="glass info-panel">
                System preferences and dispatch rules configuration appear here.
              </div>
            </div>
          )}
        </motion.div>
      </main>

      {/* Sidebar Overlay for Mobile */}
      {sidebarOpen && (
        <motion.div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        />
      )}
    </div>
  );
};

export default Dashboard;
