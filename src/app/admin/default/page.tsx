'use client';
import React, { useState, useEffect } from 'react';
import Widget from 'components/widget/Widget';
import Card from 'components/card';
import dynamic from 'next/dynamic';
import { getAdminDashboard } from 'Api/Dashboard/page';
import { getCorridorAnalytics } from 'Api/route_analytics/pages';
import {
  MdDirectionsCar,
  MdPeople,
  MdVerifiedUser,
  MdBookOnline,
  MdCancel,
  MdWarning,
  MdSecurity,
  MdNaturePeople,
} from 'react-icons/md';

const LineChart = dynamic(() => import('components/charts/LineChart'), { ssr: false });
const BarChart = dynamic(() => import('components/charts/BarChart'), { ssr: false });

export default function Dashboard() {
  const [period, setPeriod] = useState('7d');
  const [corridors, setCorridors] = useState<any[]>([]);
  const [chartRidesData, setChartRidesData] = useState([
    { name: 'Rides', data: [1, 2, 4, 3, 5, 6, 4, 7, 8, 9, 8, 10] },
    { name: 'Passengers', data: [2, 5, 8, 6, 10, 12, 9, 15, 16, 18, 17, 20] },
  ]);
  const [chartRidesOptions, setChartRidesOptions] = useState<any>({
    legend: { show: true, position: 'top' },
    chart: {
      type: 'line',
      toolbar: { show: false },
      zoom: { enabled: false },
      selection: { enabled: false },
    },
    stroke: { curve: 'smooth', width: 3 },
    xaxis: { categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] },
    colors: ['#1AC96D', '#2E86DE'],
  });

  const [chartBookingsData, setChartBookingsData] = useState([
    { name: 'Seat', data: [1, 2, 1, 2, 1, 3, 2] },
    { name: 'Parcel', data: [0, 1, 0, 1, 0, 1, 1] },
  ]);
  const [chartBookingsOptions, setChartBookingsOptions] = useState<any>({
    chart: {
      type: 'bar',
      stacked: true,
      toolbar: { show: false },
      zoom: { enabled: false },
      selection: { enabled: false },
    },
    xaxis: { categories: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] },
    colors: ['#1AC96D', '#2E86DE'],
    plotOptions: { bar: { borderRadius: 4, columnWidth: '40%' } },
  });

  const [kpis, setKpis] = useState<{
    activeRides: number;
    passengersToday: number;
    verifiedDrivers: number;
    totalBookings: number;
    cancellations: number;
    ridesToday: number;
    newUsers: number;
    openSos: number;
    reviewBacklog: number;
    flaggedContent: number;
    openTickets: number;
  }>({
    activeRides: 0,
    passengersToday: 0,
    verifiedDrivers: 0,
    totalBookings: 0,
    cancellations: 0,
    ridesToday: 0,
    newUsers: 0,
    openSos: 0,
    reviewBacklog: 0,
    flaggedContent: 0,
    openTickets: 0,
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      try {
        const [dashRes, corridorRes] = await Promise.allSettled([
          getAdminDashboard({ period }),
          getCorridorAnalytics({ limit: 5 }),
        ]);

        if (dashRes.status === 'fulfilled' && dashRes.value) {
          const data = dashRes.value.data || dashRes.value;
          setKpis({
            activeRides: Number(data.activeRides || 0),
            passengersToday: Number(data.passengersToday || 0),
            verifiedDrivers: Number(data.verifiedDrivers || 0),
            totalBookings: Number(data.totalBookings || 0),
            cancellations: Number(data.cancellations || 0),
            ridesToday: Number(data.ridesToday || 0),
            newUsers: Number(data.newUsers || 0),
            openSos: Number(data.openSos || 0),
            reviewBacklog: Number(data.reviewBacklog || 0),
            flaggedContent: Number(data.flaggedContent || 0),
            openTickets: Number(data.openTickets || 0),
          });

          if (data.ridesTrend && data.ridesTrend.length > 0) {
            const months = data.ridesTrend.map((t: any) => t.month);
            const rides = data.ridesTrend.map((t: any) => t.rides);
            const passengers = data.ridesTrend.map((t: any) => t.passengers);

            setChartRidesData([
              { name: 'Rides', data: rides },
              { name: 'Passengers', data: passengers },
            ]);
            setChartRidesOptions((prev: any) => ({
              ...prev,
              xaxis: { categories: months },
            }));
          }

          if (data.bookingsTrend && data.bookingsTrend.length > 0) {
            const days = data.bookingsTrend.map((t: any) => t.day);
            const seatBookings = data.bookingsTrend.map((t: any) => t.seat_bookings);
            const parcelBookings = data.bookingsTrend.map((t: any) => t.parcel_bookings);

            setChartBookingsData([
              { name: 'Seat', data: seatBookings },
              { name: 'Parcel', data: parcelBookings },
            ]);
            setChartBookingsOptions((prev: any) => ({
              ...prev,
              xaxis: { categories: days },
            }));
          }
        }

        if (corridorRes.status === 'fulfilled' && corridorRes.value && corridorRes.value.data) {
          setCorridors(corridorRes.value.data);
        }
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [period]);

  return (
    <div>
      {/* Period Switcher */}
      <div className="mt-3 mb-5 flex justify-end">
        <div className="flex gap-2 bg-gray-100 dark:bg-navy-800 p-1 rounded-xl w-fit">
          {['Today', '7d', '30d'].map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className="rounded-lg px-3 py-1 text-xs font-semibold transition-all"
              style={{
                backgroundColor: period === p ? '#1AC96D' : 'transparent',
                color: period === p ? 'white' : '#6b7280',
              }}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards Row 1 */}
      <div className="mt-3 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
        <Widget
          icon={<MdDirectionsCar className="h-7 w-7 text-green-500" />}
          title="Active Rides Now"
          subtitle={loading ? '...' : String(kpis.activeRides)}
        />
        <Widget
          icon={<MdPeople className="h-6 w-6 text-blue-500" />}
          title="Passengers Today"
          subtitle={loading ? '...' : String(kpis.passengersToday)}
        />
        <Widget
          icon={<MdVerifiedUser className="h-6 w-6 text-green-500" />}
          title="Verified Drivers"
          subtitle={loading ? '...' : String(kpis.verifiedDrivers)}
        />
        <Widget
          icon={<MdBookOnline className="h-6 w-6 text-indigo-500" />}
          title="Bookings (Period)"
          subtitle={loading ? '...' : String(kpis.totalBookings)}
        />
      </div>

      {/* KPI Cards Row 2 */}
      <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
        <Widget
          icon={<MdCancel className="h-6 w-6 text-red-500" />}
          title="Cancellations"
          subtitle={loading ? '...' : String(kpis.cancellations)}
        />
        <Widget
          icon={<MdNaturePeople className="h-6 w-6 text-green-500" />}
          title="CO₂ Saved (kg)"
          subtitle={loading ? '...' : String(kpis.passengersToday * 24)}
        />
        <Widget
          icon={<MdDirectionsCar className="h-6 w-6 text-yellow-500" />}
          title="Rides Today"
          subtitle={loading ? '...' : String(kpis.ridesToday)}
        />
        <Widget
          icon={<MdPeople className="h-6 w-6 text-purple-500" />}
          title="New Users (Period)"
          subtitle={loading ? '...' : String(kpis.newUsers)}
        />
      </div>

      {/* Urgent Action Cards */}
      <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <a href="/admin/safety">
          <Card extra="!p-4 border-l-4 border-red-500 hover:shadow-lg transition-all cursor-pointer">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-red-500">🚨 SOS Events</p>
                <p className="text-2xl font-bold text-navy-700 dark:text-white mt-1">
                  {loading ? '...' : kpis.openSos}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Open — action required</p>
              </div>
              <MdSecurity className="h-8 w-8 text-red-200" />
            </div>
          </Card>
        </a>

        <a href="/admin/verification">
          <Card extra="!p-4 border-l-4 border-yellow-500 hover:shadow-lg transition-all cursor-pointer">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-yellow-600">⏳ Verification Queue</p>
                <p className="text-2xl font-bold text-navy-700 dark:text-white mt-1">
                  {loading ? '...' : kpis.reviewBacklog}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Ambiguous cases pending</p>
              </div>
              <MdVerifiedUser className="h-8 w-8 text-yellow-200" />
            </div>
          </Card>
        </a>

        <a href="/admin/moderation">
          <Card extra="!p-4 border-l-4 border-blue-500 hover:shadow-lg transition-all cursor-pointer">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-blue-500">🚩 Flagged Content</p>
                <p className="text-2xl font-bold text-navy-700 dark:text-white mt-1">
                  {loading ? '...' : kpis.flaggedContent}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Reviews & messages</p>
              </div>
              <MdWarning className="h-8 w-8 text-blue-200" />
            </div>
          </Card>
        </a>

        <a href="/admin/support">
          <Card extra="!p-4 border-l-4 border-green-500 hover:shadow-lg transition-all cursor-pointer">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-green-600">💬 Open Tickets</p>
                <p className="text-2xl font-bold text-navy-700 dark:text-white mt-1">
                  {loading ? '...' : kpis.openTickets}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Active customer inquiries</p>
              </div>
              <MdPeople className="h-8 w-8 text-green-200" />
            </div>
          </Card>
        </a>
      </div>

      {/* Charts Section */}
      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-2">
        <Card extra="!p-5">
          <div className="mb-4">
            <h4 className="text-lg font-bold text-navy-700 dark:text-white">Rides & Passengers Trend</h4>
            <p className="text-xs text-gray-400">Monthly overview across all corridors</p>
          </div>
          <LineChart chartOptions={chartRidesOptions} chartData={chartRidesData} />
        </Card>

        <Card extra="!p-5">
          <div className="mb-4">
            <h4 className="text-lg font-bold text-navy-700 dark:text-white">Bookings by Type (Last 7 days)</h4>
            <p className="text-xs text-gray-400">Seat bookings vs Parcel bookings</p>
          </div>
          <BarChart chartOptions={chartBookingsOptions} chartData={chartBookingsData} />
        </Card>
      </div>

      {/* Bottom Section: Verification Breakdown & Top Corridors */}
      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        {/* Verification Outcomes */}
        <Card extra="!p-5">
          <h4 className="text-lg font-bold text-navy-700 dark:text-white mb-1">Verification Outcomes</h4>
          <p className="text-xs text-gray-400 mb-4">AI Processing Overview</p>

          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-semibold text-gray-600 dark:text-gray-300">Auto-Verified</span>
                <span className="font-bold text-green-600">{kpis.verifiedDrivers} Users</span>
              </div>
              <div className="h-2 w-full rounded-full bg-gray-100 dark:bg-navy-700">
                <div className="h-2 rounded-full" style={{ width: kpis.newUsers > 0 ? `${Math.min(100, Math.round((kpis.verifiedDrivers / kpis.newUsers) * 100))}%` : '0%', backgroundColor: '#1AC96D' }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-semibold text-gray-600 dark:text-gray-300">Manual Review Queue</span>
                <span className="font-bold text-yellow-600">{kpis.reviewBacklog} Cases</span>
              </div>
              <div className="h-2 w-full rounded-full bg-gray-100 dark:bg-navy-700">
                <div className="h-2 rounded-full" style={{ width: kpis.newUsers > 0 ? `${Math.min(100, Math.round((kpis.reviewBacklog / kpis.newUsers) * 100))}%` : '0%', backgroundColor: '#E7A115' }} />
              </div>
            </div>
          </div>

          <div className="mt-4 rounded-xl p-3 text-xs bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-300">
            Total users registered: <strong>{kpis.newUsers}</strong>
          </div>
        </Card>

        {/* Top Corridors Table */}
        <Card extra="!p-5 xl:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h4 className="text-lg font-bold text-navy-700 dark:text-white">Top Corridors</h4>
              <p className="text-xs text-gray-400">By demand (Live Database Data)</p>
            </div>
            <a href="/admin/Route_Analytics" className="text-xs font-semibold text-green-600 hover:underline">View all →</a>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 dark:border-white/10 text-left text-xs text-gray-400 uppercase">
                  <th className="pb-2">Corridor</th>
                  <th className="pb-2 text-right">Rides</th>
                  <th className="pb-2 text-right">Pax</th>
                  <th className="pb-2 text-right">Utilisation</th>
                  <th className="pb-2 text-right">Avg Fare</th>
                </tr>
              </thead>
              <tbody>
                {corridors.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-4 text-center text-xs text-gray-400">
                      No corridor data found.
                    </td>
                  </tr>
                ) : (
                  corridors.map((c, i) => (
                    <tr key={i} className="border-b border-gray-50 dark:border-white/5 hover:bg-gray-50 dark:hover:bg-navy-700/50">
                      <td className="py-2.5 font-semibold text-navy-700 dark:text-white">{c.corridor}</td>
                      <td className="py-2.5 text-right text-gray-600 dark:text-gray-300">{c.rides}</td>
                      <td className="py-2.5 text-right text-gray-600 dark:text-gray-300">{c.passengers ?? c.pax ?? 0}</td>
                      <td className="py-2.5 text-right font-semibold text-green-600">{c.utilisation}%</td>
                      <td className="py-2.5 text-right font-semibold text-navy-700 dark:text-white">₹{c.fare?.avg || c.avgFare || 0}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}
