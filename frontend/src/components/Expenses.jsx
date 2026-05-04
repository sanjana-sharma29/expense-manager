import React, { useEffect, useState, useMemo } from "react";
import { 
  TrendingDown, 
  DollarSign, 
  ArrowDownLeft, 
  Plus,
  Filter,
  Download,
  Calendar,
  PieChart,
  Activity,
  MoreHorizontal,
  ChevronRight,
  List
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

const Expenses = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("Monthly");

  useEffect(() => {
    const fetchExpenses = async () => {
      try {
        const response = await api.get("/transaction/get");
        if (response.data?.success) {
          const expenseOnly = response.data.data.filter(t => t.type === 'expense');
          setTransactions(expenseOnly);
        }
      } catch (error) {
        console.error("Failed to fetch expenses:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchExpenses();
  }, []);

  const handleExport = () => {
    exportToExcel(transactions, "expenses");
  };

  const stats = useMemo(() => {
    const total = transactions.reduce((acc, cur) => acc + cur.amount, 0);
    const avg = transactions.length > 0 ? total / transactions.length : 0;
    return {
      total: total,
      average: avg,
      count: transactions.length
    };
  }, [transactions]);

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

    transactions.forEach(t => {
      const date = new Date(t.date);
      const monthName = months[date.getMonth()];
      if (grouped[monthName]) {
        grouped[monthName].amount += t.amount;
      }
    });

    return last6Months.map(m => grouped[m]);
  }, [transactions]);

  const categories = useMemo(() => {
    const counts = {};
    transactions.forEach(t => {
      counts[t.category] = (counts[t.category] || 0) + t.amount;
    });
    return Object.entries(counts)
      .map(([name, amount]) => ({ name, amount }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 4);
  }, [transactions]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12 animate-in fade-in duration-500">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Expense Overview</h1>
          <p className="text-gray-500">Track and manage your expenses</p>
        </div>
        <Link 
          to="/add-transaction?type=expense"
          className="flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-xl font-bold shadow-lg shadow-orange-500/30 hover:scale-105 transition-transform active:scale-95"
        >
          <Plus size={20} />
          Add Expense
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 bg-white/50 p-1.5 rounded-xl border border-gray-100 w-fit">
        {["Daily", "Weekly", "Monthly", "Yearly"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-6 py-2 text-sm font-bold rounded-lg transition-all ${
              activeTab === tab 
                ? "bg-orange-500 text-white shadow-md shadow-orange-500/20" 
                : "text-gray-500 hover:text-gray-800"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-3 space-y-8">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { title: "Total Expenses", value: `$${stats.total.toLocaleString()}`, icon: DollarSign, color: "text-orange-600" },
              { title: "Average Expense", value: `$${Math.round(stats.average).toLocaleString()}`, icon: Activity, color: "text-orange-500" },
              { title: "Transactions", value: stats.count, icon: List, color: "text-orange-400" },
            ].map((stat, idx) => (
              <motion.div
                key={stat.title}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.1 }}
                className={`p-6 bg-white rounded-2xl shadow-sm border ${idx === 0 ? "border-orange-500/20 ring-1 ring-orange-500/10" : "border-gray-100"} hover:shadow-md transition-shadow relative overflow-hidden`}
              >
                <div className="flex items-center justify-between relative z-10">
                  <div>
                    <p className="text-sm font-medium text-gray-500">{stat.title}</p>
                    <h3 className="text-2xl font-bold text-gray-800 mt-1">{stat.value}</h3>
                  </div>
                  <div className={`p-3 rounded-xl bg-orange-50 ${stat.color}`}>
                    <stat.icon size={24} />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Chart Section */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-xl font-bold text-gray-800">Daily Expense Trends</h2>
              <div className="p-2 bg-orange-50 text-orange-500 rounded-lg">
                <TrendingDown size={20} />
              </div>
            </div>
            
            <div className="h-[350px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="expenseGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f97316" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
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
                      background: 'white'
                    }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="amount" 
                    stroke="#f97316" 
                    strokeWidth={4}
                    fillOpacity={1} 
                    fill="url(#expenseGradient)" 
                    animationDuration={2000}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Transactions Section */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <h2 className="text-xl font-bold text-gray-800">Expense Transactions</h2>
              <div className="flex items-center gap-3">
                <Link to="/transactions" className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                  All Transactions
                </Link>
                <button 
                  onClick={handleExport}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-orange-500 rounded-lg hover:bg-orange-600 transition-colors"
                >
                  <Download size={16} />
                  Export
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {transactions.length > 0 ? (
                transactions.slice(0, 6).map((t, idx) => (
                  <div key={t._id || idx} className="flex items-center gap-4 p-4 rounded-xl border border-transparent hover:border-gray-100 hover:bg-gray-50/50 transition-all group">
                    <div className="p-3 rounded-full bg-rose-50 text-rose-500 group-hover:scale-110 transition-transform">
                      <ArrowDownLeft size={20} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-gray-800 truncate">{t.description}</p>
                      <p className="text-xs text-gray-500">{t.category} • {new Date(t.date).toLocaleDateString()}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-rose-600">-${t.amount.toLocaleString()}</p>
                      <button className="text-gray-400 hover:text-gray-600">
                        <MoreHorizontal size={16} />
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-12 text-center text-gray-400">
                  No expense transactions found.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Panel */}
        <div className="space-y-8">
          {/* Recent Activity Card */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h2 className="text-lg font-bold text-gray-800 mb-6">Quick Overview</h2>
            <div className="space-y-6">
              {transactions.slice(0, 3).map((t, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-orange-500 mt-2 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-bold text-gray-800 leading-tight">{t.description}</p>
                    <p className="text-xs text-gray-500 mt-1">${t.amount.toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
            <Link to="/transactions" className="mt-8 flex items-center justify-between text-sm font-bold text-orange-600 hover:gap-2 transition-all">
              See full history
              <ChevronRight size={16} />
            </Link>
          </div>

          {/* Spending by Category */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-gray-800">By Category</h2>
              <PieChart size={18} className="text-gray-400" />
            </div>
            <div className="space-y-4">
              {categories.map((cat, i) => (
                <div key={i} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-gray-600">{cat.name}</span>
                    <span className="font-bold text-gray-800">${cat.amount.toLocaleString()}</span>
                  </div>
                  <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${(cat.amount / stats.total) * 100}%` }}
                      className="h-full bg-orange-500 rounded-full"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Helpful Tip */}
          <div className="p-6 bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl text-white shadow-lg shadow-orange-500/20">
            <h3 className="font-bold mb-2">Smart Saving Tip</h3>
            <p className="text-sm text-white/90 leading-relaxed">
              Try to reduce your "{categories[0]?.name || 'Top'}" spending by 10% this month to reach your goal faster!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Expenses;
