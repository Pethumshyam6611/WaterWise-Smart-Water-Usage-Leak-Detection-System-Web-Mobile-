import { useEffect, useState } from 'react';
import { Droplets, TrendingUp, AlertTriangle, DollarSign } from 'lucide-react';
import { useHouseholdStore } from '../services/store';
import { householdApi, waterUsageApi, alertApi } from '../services/api';
import toast from 'react-hot-toast';

export default function Dashboard() {
  const { selectedHousehold, households, setHouseholds, setSelectedHousehold } = useHouseholdStore();
  const [stats, setStats] = useState<any>(null);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHouseholds();
  }, []);

  useEffect(() => {
    if (selectedHousehold) {
      loadDashboardData();
    }
  }, [selectedHousehold]);

  const loadHouseholds = async () => {
    try {
      const response = await householdApi.getAll();
      const householdList = response.data.data?.households || [];
      setHouseholds(householdList);
      if (householdList.length > 0 && !selectedHousehold) {
        setSelectedHousehold(householdList[0]);
      }
    } catch (error) {
      toast.error('Failed to load households');
    }
  };

  const loadDashboardData = async () => {
    if (!selectedHousehold) return;

    try {
      setLoading(true);
      const [statsRes, alertsRes] = await Promise.all([
        waterUsageApi.getStats(selectedHousehold._id, { period: 'week' }),
        alertApi.getByHousehold(selectedHousehold._id, { limit: 5 }),
      ]);

      setStats(statsRes.data.data?.statistics);
      setAlerts(alertsRes.data.data?.alerts || []);
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!selectedHousehold) {
    return (
      <div className="text-center py-12">
        <Droplets className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">No Household Found</h2>
        <p className="text-gray-600">Create a household to start monitoring water usage</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <select
          className="input max-w-xs"
          value={selectedHousehold._id}
          onChange={(e) => {
            const household = households.find((h) => h._id === e.target.value);
            if (household) setSelectedHousehold(household);
          }}
        >
          {households.map((h) => (
            <option key={h._id} value={h._id}>
              {h.name}
            </option>
          ))}
        </select>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Usage"
          value={`${stats?.totalUsage?.toFixed(0) || 0} L`}
          icon={<Droplets className="w-8 h-8 text-primary-600" />}
          trend="+5%"
        />
        <StatCard
          title="Average Usage"
          value={`${stats?.avgUsage?.toFixed(0) || 0} L`}
          icon={<TrendingUp className="w-8 h-8 text-success-600" />}
        />
        <StatCard
          title="Anomalies"
          value={stats?.anomalyCount || 0}
          icon={<AlertTriangle className="w-8 h-8 text-warning-600" />}
        />
        <StatCard
          title="Est. Bill"
          value="$45.20"
          icon={<DollarSign className="w-8 h-8 text-primary-600" />}
        />
      </div>

      {/* Recent Alerts */}
      <div className="card">
        <h2 className="text-xl font-bold mb-4">Recent Alerts</h2>
        {alerts.length > 0 ? (
          <div className="space-y-3">
            {alerts.map((alert) => (
              <div
                key={alert._id}
                className="flex items-start space-x-3 p-4 bg-gray-50 rounded-lg"
              >
                <AlertTriangle className="w-5 h-5 text-warning-600 mt-0.5" />
                <div className="flex-1">
                  <h3 className="font-medium text-gray-900">{alert.title}</h3>
                  <p className="text-sm text-gray-600">{alert.message}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-600">No alerts</p>
        )}
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, trend }: any) {
  return (
    <div className="card">
      <div className="flex justify-between items-start mb-4">
        <div>
          <p className="text-sm text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
        </div>
        <div className="p-3 bg-primary-50 rounded-lg">{icon}</div>
      </div>
      {trend && <p className="text-sm text-success-600">{trend} from last week</p>}
    </div>
  );
}
