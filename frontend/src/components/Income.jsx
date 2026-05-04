import React, { useEffect, useState, useMemo } from "react";
import { 
  TrendingUp, 
  DollarSign, 
  ArrowUpRight, 
  Plus,
  Filter,
  Download,
  Calendar,
  PieChart,
  Activity,
  MoreHorizontal
} from "lucide-react";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Area,
  AreaChart
} from "recharts";
import { api } from "../lib/api";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { exportToExcel } from "../lib/excelExport";

const Income = () => {
  const [incomes, setIncomes] = useState([]);
  const [stats, setStats] = useState({ totalIncome: 0, averageIncome: 0, count: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        console.log("Fetching income data from API...");
        const [incomeRes, overviewRes] = await Promise.all([
          api.get("/income"),
          api.get("/income/overview")
        ]);

        console.log("Income API Response:", incomeRes.data);
        console.log("Overview API Response:", overviewRes.data);

        if (incomeRes.data?.success) {
          setIncomes(incomeRes.data.data);
        } else {
          console.warn("Income API returned success: false");
        }

        if (overviewRes.data?.success) {
          setStats(overviewRes.data.data);
        } else {
          console.warn("Overview API returned success: false");
        }
      } catch (error) {
        console.error("Failed to fetch income data:", error);
        // Optionally set an error state here to show in the UI
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const chartData = useMemo(() => {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const last6Months = [];
    const grouped = {};

    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const monthName = months[d.getMonth()];
      last6Months.push(monthName);
      grouped[monthName] = { name: monthName, amount: 0 };
    }

    incomes.forEach(inc => {
      const date = new Date(inc.date);
      const monthName = months[date.getMonth()];
      if (grouped[monthName]) {
        grouped[monthName].amount += inc.amount;
      }
    });

    return last6Months.map(m => grouped[m]);
  }, [incomes]);

  const handleExport = () => {
    const dataWithTyped = incomes.map(item => ({ ...item, type: 'income' }));
    exportToExcel(dataWithTyped, "income");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-12 h-12 border-4 border-sunset-peach border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12 animate-in fade-in duration-500">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Income Overview</h1>
          <p className="text-gray-500">Track and manage your income sources</p>
        </div>
        <Link 
          to="/add-transaction?type=income"
          className="flex items-center justify-center gap-2 px-6 py-3 bg-sunset-gradient text-white rounded-xl font-bold shadow-lg shadow-sunset-pink/30 hover:scale-105 transition-transform active:scale-95"
        >
          <Plus size={20} />
          Add Income
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { title: "Total Income", value: `$${stats.totalIncome.toLocaleString()}`, icon: DollarSign, color: "from-pink-500 to-rose-400" },
          { title: "Average Income", value: `$${Math.round(stats.averageIncome).toLocaleString()}`, icon: Activity, color: "from-orange-400 to-amber-300" },
          { title: "Transactions", value: stats.count, icon: Calendar, color: "from-peach-400 to-orange-200" },
        ].map((stat, idx) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="relative overflow-hidden p-6 bg-white rounded-2xl shadow-sm border border-gray-100 group"
          >
            <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${stat.color} opacity-[0.03] -mr-8 -mt-8 rounded-full group-hover:scale-110 transition-transform`} />
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-xl bg-gradient-to-br ${stat.color} text-white shadow-md`}>
                <stat.icon size={24} />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">{stat.title}</p>
                <h3 className="text-2xl font-bold text-gray-800">{stat.value}</h3>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Chart Section */}
      <div className="bg-white/70 backdrop-blur-md p-6 rounded-2xl shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-xl font-bold text-gray-800">Daily Income Trends</h2>
            <p className="text-sm text-gray-500">Visual representation of your earnings</p>
          </div>
          <div className="p-2 bg-gray-50 rounded-lg text-gray-400">
            <TrendingUp size={20} />
          </div>
        </div>
        
        <div className="h-[350px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ff7eb3" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#ff7eb3" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
              <XAxis 
                dataKey="name" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#9ca3af', fontSize: 12 }}
                dy={10}
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#9ca3af', fontSize: 12 }}
                tickFormatter={(val) => `$${val}`}
              />
              <Tooltip 
                contentStyle={{ 
                  borderRadius: '16px', 
                  border: 'none', 
                  boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)',
                  background: 'rgba(255, 255, 255, 0.9)'
                }}
              />
              <Area 
                type="monotone" 
                dataKey="amount" 
                stroke="#ff7eb3" 
                strokeWidth={4}
                fillOpacity={1} 
                fill="url(#incomeGradient)" 
                animationDuration={2000}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Transactions Section */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <h2 className="text-xl font-bold text-gray-800">Income Transactions</h2>
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
              <Filter size={16} />
              Filter
            </button>
            <button 
              onClick={handleExport}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-sunset-peach bg-sunset-pink/10 rounded-lg hover:bg-sunset-pink/20 transition-colors"
            >
              <Download size={16} />
              Export
            </button>
          </div>
        </div>

        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left">
            <thead>
              <tr className="text-gray-400 text-sm border-b border-gray-50">
                <th className="pb-4 font-medium">Description</th>
                <th className="pb-4 font-medium">Category</th>
                <th className="pb-4 font-medium">Date</th>
                <th className="pb-4 font-medium text-right">Amount</th>
                <th className="pb-4 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {incomes.length > 0 ? (
                incomes.map((inc, idx) => (
                  <tr key={inc._id || idx} className="group hover:bg-gray-50/50 transition-colors">
                    <td className="py-4 font-bold text-gray-800">{inc.description}</td>
                    <td className="py-4">
                      <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-medium">
                        {inc.category}
                      </span>
                    </td>
                    <td className="py-4 text-sm text-gray-500">
                      {new Date(inc.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td className="py-4 text-right font-bold text-emerald-600">
                      +${inc.amount.toLocaleString()}
                    </td>
                    <td className="py-4 text-right">
                      <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                        <MoreHorizontal size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="py-12 text-center text-gray-400">
                    No income transactions found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Income;
