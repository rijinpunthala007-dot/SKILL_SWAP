import { useQuery } from '@tanstack/react-query';
import { analyticsApi } from '../services/api.service';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { BarChart3, Activity, TrendingUp } from 'lucide-react';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const COLORS = ['#28A745', '#FFAB00', '#DE350B', '#16302B', '#264D45', '#757D78'];

const TOOLTIP_CONTENT_STYLE = {
  background: '#FFFFFF',
  border: '1px solid #E5E4DF',
  borderRadius: '12px',
  boxShadow: '0 10px 30px -5px rgba(20, 35, 29, 0.12)',
};

export function AnalyticsPage() {
  useDocumentTitle('Learning Analytics — SkillSwap');
  const { data: globalData, isLoading: loadingGlobal } = useQuery({
    queryKey: ['analytics', 'global'],
    queryFn: () => analyticsApi.getGlobal(),
  });

  const { data: personalData, isLoading: loadingPersonal } = useQuery({
    queryKey: ['analytics', 'personal'],
    queryFn: () => analyticsApi.getPersonal(),
  });

  const globalStats = globalData?.data?.data;
  const personalStats = personalData?.data?.data;

  const skillNames = Array.from(
    new Set([
      ...(globalStats?.supply.map((s) => s.skillName) ?? []),
      ...(globalStats?.demand.map((d) => d.skillName) ?? []),
    ])
  );

  const skillComparisonData = skillNames.map((name) => {
    const offered =
      globalStats?.supply.find((s) => s.skillName.toLowerCase() === name.toLowerCase())?.count ?? 0;
    const wanted =
      globalStats?.demand.find((d) => d.skillName.toLowerCase() === name.toLowerCase())?.count ?? 0;
    return { name, Offered: offered, Wanted: wanted };
  });

  const requestPieData = personalStats
    ? [
        { name: 'Accepted', value: personalStats.requests.accepted },
        { name: 'Pending', value: personalStats.requests.pending },
        { name: 'Rejected', value: personalStats.requests.rejected },
      ].filter((d) => d.value > 0)
    : [];

  const messageData = personalStats
    ? [
        { name: 'Sent', Count: personalStats.messages.sent },
        { name: 'Received', Count: personalStats.messages.received },
      ]
    : [];

  const isLoading = loadingGlobal || loadingPersonal;

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-8 py-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-neutral-500 flex items-center gap-2.5">
          <BarChart3 className="w-7 h-7 text-[#16302B]" />
          Analytics
        </h1>
        <p className="text-neutral-300 text-sm mt-1">
          Personal exchange activity alongside campus skill supply and demand.
        </p>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center py-24">
          <div className="w-8 h-8 border-2 border-[#16302B] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {/* Personal Activity Card */}
          <div className="glass-card p-6 space-y-6 md:col-span-2">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <h2 className="font-heading text-lg font-semibold text-neutral-500 flex items-center gap-2">
                <Activity className="w-5 h-5 text-[#16302B]" />
                Your activity summary
              </h2>
              {personalStats && (
                <span className="bg-[#EBF2EF] text-[#16302B] border border-[#C2D6CE] text-xs font-mono tabular-nums font-medium px-2.5 py-0.5 rounded-full">
                  {personalStats.messages.sent + personalStats.messages.received} total messages
                </span>
              )}
            </div>

            {requestPieData.length === 0 && messageData.every((d) => d.Count === 0) ? (
              <div className="text-center py-12 text-neutral-200 text-sm">
                No activity recorded yet. Accept swap requests and message peers to generate chart
                data.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Request outcomes pie chart */}
                {requestPieData.length > 0 && (
                  <div className="space-y-3">
                    <p className="text-xs text-neutral-300 font-semibold text-center">
                      Exchange requests
                    </p>
                    <div className="h-48">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={requestPieData}
                            cx="50%"
                            cy="50%"
                            innerRadius={42}
                            outerRadius={68}
                            paddingAngle={3}
                            dataKey="value"
                          >
                            {requestPieData.map((_entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip
                            contentStyle={TOOLTIP_CONTENT_STYLE}
                            itemStyle={{ color: '#1F2E28' }}
                            labelStyle={{ color: '#14231D', fontWeight: 600 }}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="flex justify-center gap-4 flex-wrap">
                      {requestPieData.map((d, index) => (
                        <div
                          key={d.name}
                          className="flex items-center gap-1.5 text-xs text-neutral-300 font-medium font-mono tabular-nums"
                        >
                          <span
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ backgroundColor: COLORS[index % COLORS.length] }}
                          />
                          {d.name} ({d.value})
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Messages sent vs received bar chart */}
                {messageData.length > 0 && (
                  <div className="space-y-3">
                    <p className="text-xs text-neutral-300 font-semibold text-center">
                      Messages sent vs. received
                    </p>
                    <div className="h-48">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={messageData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#E5E4DF" />
                          <XAxis
                            dataKey="name"
                            stroke="#757D78"
                            tick={{ fill: '#4A544F', fontSize: 12 }}
                          />
                          <YAxis stroke="#757D78" tick={{ fill: '#4A544F', fontSize: 12 }} />
                          <Tooltip
                            contentStyle={TOOLTIP_CONTENT_STYLE}
                            itemStyle={{ color: '#1F2E28' }}
                            labelStyle={{ color: '#14231D', fontWeight: 600 }}
                          />
                          <Bar dataKey="Count" fill="#16302B" radius={[6, 6, 0, 0]}>
                            {messageData.map((_entry, index) => (
                              <Cell
                                key={`cell-${index}`}
                                fill={index === 0 ? '#16302B' : '#28A745'}
                              />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Global Skill Trends Card */}
          <div className="glass-card p-6 space-y-6 md:col-span-2">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <h2 className="font-heading text-lg font-semibold text-neutral-500 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-success-300" />
                Global skill demand vs. supply
              </h2>
              <span className="bg-[#EBF2EF] text-[#16302B] border border-[#C2D6CE] text-xs font-mono tabular-nums font-medium px-2.5 py-0.5 rounded-full">
                {skillComparisonData.length} tracked skills
              </span>
            </div>

            {skillComparisonData.length === 0 ? (
              <div className="text-center py-12 text-neutral-200 text-sm">
                No registered user skills found yet.
              </div>
            ) : (
              <div className="w-full overflow-x-auto scrollbar-hide">
                <div className="h-72 min-w-[600px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={skillComparisonData}
                      margin={{ top: 10, right: 10, left: -10, bottom: 16 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#E5E4DF" />
                      <XAxis
                        dataKey="name"
                        stroke="#757D78"
                        tick={{ fill: '#4A544F', fontSize: 12 }}
                        angle={-15}
                        textAnchor="end"
                        interval={0}
                      />
                      <YAxis stroke="#757D78" tick={{ fill: '#4A544F', fontSize: 12 }} />
                      <Tooltip
                        contentStyle={TOOLTIP_CONTENT_STYLE}
                        itemStyle={{ color: '#1F2E28' }}
                        labelStyle={{ color: '#14231D', fontWeight: 600 }}
                      />
                      <Legend wrapperStyle={{ fontSize: 12, paddingTop: 10, color: '#4A544F' }} />
                      <Bar dataKey="Offered" name="Supply (Offered)" fill="#28A745" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="Wanted" name="Demand (Wanted)" fill="#16302B" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
