"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  getStats,
} from "@/services/api";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface Stats {
  total_processed: number;
  verified_count: number;
  needs_review_count: number;
  avg_confidence_score: number;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStats() {
      try {
        const data = await getStats();
        setStats(data);
      } catch (err) {
        console.error("Failed to load stats", err);
      } finally {
        setLoading(false);
      }
    }

    loadStats();
    // Poll every 5 seconds for live updates
    const interval = setInterval(loadStats, 5000);
    return () => clearInterval(interval);
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-[calc(100vh-100px)]">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    </div>
  );

  if (!stats) return <div className="p-8 text-center text-red-500">System Offline. Check Backend.</div>;

  const chartData = [
    { name: "Verified", value: stats.verified_count, fill: "#10b981" },
    { name: "Needs Review", value: stats.needs_review_count, fill: "#ef4444" },
  ];

  return (
    <main className="p-8 space-y-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
         <div>
            <h1 className="text-4xl font-black bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-slate-400">
              Executive Dashboard
            </h1>
            <p className="text-muted-foreground mt-2 text-lg">Real-time overview of provider data validation.</p>
         </div>
         <div className="flex items-center gap-2 px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold animate-pulse">
            <span className="w-2 h-2 rounded-full bg-green-500"></span>
            LIVE SYSTEM
         </div>
      </div>

      {/* Stat Cards - Professional Gradient Design */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-xl border border-slate-100 dark:border-slate-800 relative overflow-hidden group hover:shadow-2xl transition-all">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <svg className="w-24 h-24 text-blue-500" fill="currentColor" viewBox="0 0 24 24"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>
          </div>
          <div className="relative z-10">
            <h3 className="text-sm font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-1">Total Providers</h3>
            <div className="text-5xl font-black text-slate-900 dark:text-white">{stats.total_processed.toLocaleString()}</div>
            <div className="mt-4 text-xs font-medium text-blue-500 flex items-center gap-1">
               <span className="bg-blue-100 px-2 py-0.5 rounded text-blue-700">All Records</span>
            </div>
          </div>
          <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-indigo-500"></div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-xl border border-slate-100 dark:border-slate-800 relative overflow-hidden group hover:shadow-2xl transition-all">
           <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <svg className="w-24 h-24 text-green-500" fill="currentColor" viewBox="0 0 24 24"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>
          </div>
          <div className="relative z-10">
            <h3 className="text-sm font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-1">Verified</h3>
            <div className="text-5xl font-black text-green-600 dark:text-green-400">{stats.verified_count.toLocaleString()}</div>
            <div className="mt-4 text-xs font-medium text-green-600 flex items-center gap-1">
               <span className="bg-green-100 px-2 py-0.5 rounded text-green-700">{(stats.total_processed > 0 ? (stats.verified_count / stats.total_processed * 100).toFixed(1) : 0)}% Success Rate</span>
            </div>
          </div>
          <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-green-500 to-emerald-500"></div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-xl border border-slate-100 dark:border-slate-800 relative overflow-hidden group hover:shadow-2xl transition-all">
           <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <svg className="w-24 h-24 text-red-500" fill="currentColor" viewBox="0 0 24 24"><path d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z"/></svg>
          </div>
          <div className="relative z-10">
            <h3 className="text-sm font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-1">Needs Review</h3>
            <div className="text-5xl font-black text-red-500 dark:text-red-400">{stats.needs_review_count.toLocaleString()}</div>
            <div className="mt-4 text-xs font-medium text-red-600 flex items-center gap-1">
               <span className="bg-red-100 px-2 py-0.5 rounded text-red-700">{(stats.total_processed > 0 ? (stats.needs_review_count / stats.total_processed * 100).toFixed(1) : 0)}% Flagged</span>
            </div>
          </div>
          <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-red-500 to-orange-500"></div>
        </div>
      </div>

      {/* Chart */}
      <Card className="border border-slate-100 dark:border-slate-800 shadow-xl overflow-hidden bg-white dark:bg-slate-900">
        <CardHeader className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
          <CardTitle className="flex items-center gap-2">
             Analytics Overview 
             <span className="text-xs font-normal text-slate-500 bg-white px-2 py-0.5 rounded border border-slate-200">Real-time</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis 
                dataKey="name" 
                axisLine={false} 
                tickLine={false} 
                className="text-xs font-medium text-slate-500" 
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                className="text-xs font-medium text-slate-500" 
              />
              <Tooltip 
                cursor={{ fill: 'rgba(0,0,0,0.05)' }}
                content={({ active, payload, label }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="bg-white dark:bg-slate-800 p-3 rounded-lg shadow-xl border border-slate-100 dark:border-slate-700 min-w-[150px]">
                        <p className="font-semibold text-slate-900 dark:text-white mb-2">{label}</p>
                        <div className="flex items-center justify-between gap-4">
                          <div className="flex items-center gap-2">
                             <div 
                               className="w-2 h-2 rounded-full" 
                               style={{ backgroundColor: payload[0].color }}
                             />
                             <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Count</span>
                          </div>
                          <span className="text-sm font-bold text-slate-700 dark:text-slate-200">
                            {Number(payload[0].value).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar 
                dataKey="value" 
                radius={[8, 8, 0, 0]} 
                barSize={60}
              />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </main>
  );
}
