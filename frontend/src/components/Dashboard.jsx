import React, { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Wallet, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Plus,
  Calendar,
  MoreVertical,
  Search
} from "lucide-react";
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from "recharts";
import { api } from "../lib/api";
import { motion } from "framer-motion";

const Dashboard = () => {
  const [data, setData] = useState({ income: 0, expense: 0, balance: 0, transactions: [] });
  const [loading, setLoading] = useState(true);
  const [timeframe, setTimeframe] = useState("Monthly");

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const response = await api.get("/transaction/summary");
        if (response.data?.success) {
          const { totalIncome, totalExpense, balance, transactions } = response.data.data;
          setData({ income: totalIncome, expense: totalExpense, balance, transactions: transactions || [] });
        }
      } catch (error) {
        console.error("Failed to fetch summary:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchSummary();
  }, []);

  const chartData = useMemo(() => {
    // Group transactions by month for the last 6 months
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const groupedData = {};

    // Get last 6 months including current
    const last6Months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const monthName = months[d.getMonth()];
      last6Months.push(monthName);
      groupedData[monthName] = { name: monthName, income: 0, expense: 0 };
    }

    data.transactions.forEach(t => {
      const date = new Date(t.date);
      const monthName = months[date.getMonth()];
      if (groupedData[monthName]) {
        if (t.type === 'income') groupedData[monthName].income += t.amount;
        else groupedData[monthName].expense += t.amount;
      }
    });

    return last6Months.map(m => groupedData[m]);
  }, [data.transactions]);

  const savingsRate = useMemo(() => {
    if (data.income === 0) return 0;
    return Math.max(0, ((data.income - data.expense) / data.income) * 100).toFixed(1);
  }, [data.income, data.expense]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-12 h-12 border-4 border-sunset-pink border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const summaryCards = [
    { 
      title: "Total Balance", 
      value: `$${data.balance.toLocaleString()}`, 
      icon: Wallet, 
      trend: "+2.5%", 
      isUp: true,
      color: "bg-blue-50 text-blue-600"
    },
    { 
      title: "Monthly Income", 
      value: `$${data.income.toLocaleString()}`, 
      icon: ArrowUpRight, 
      trend: "+12%", 
      isUp: true,
      color: "bg-emerald-50 text-emerald-600"
    },
    { 
      title: "Monthly Expenses", 
      value: `$${data.expense.toLocaleString()}`, 
      icon: ArrowDownLeft, 
      trend: "-5.4%", 
      isUp: false,
      color: "bg-rose-50 text-rose-600"
    },
    { 
      title: "Savings Rate", 
      value: `${savingsRate}%`, 
      icon: TrendingUp, 
      trend: "+1.2%", 
      isUp: true,
      color: "bg-amber-50 text-amber-600"
    },
  ];

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Finance Dashboard</h1>
          <p className="text-gray-500">Track your income and expenses with ease</p>
        </div>
        <motion.div
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Link 
            to="/add-transaction"
            className="flex items-center justify-center gap-2 px-6 py-3 bg-sunset-gradient text-white rounded-xl font-bold shadow-lg shadow-sunset-pink/30 transition-transform"
          >
            <Plus size={20} />
            Add Transaction
          </Link>
        </motion.div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {summaryCards.map((card, index) => (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ scale: 1.03 }}
              className="p-6 bg-white rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow cursor-default"
            >
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-xl ${card.color}`}>
                <card.icon size={24} />
              </div>
              <div className={`flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full ${
                card.isUp ? "bg-emerald-100 text-emerald-600" : "bg-rose-100 text-rose-600"
              }`}>
                {card.isUp ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                {card.trend}
              </div>
            </div>
            <p className="text-sm font-medium text-gray-500">{card.title}</p>
            <h3 className="text-2xl font-bold text-gray-800 mt-1">{card.value}</h3>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Financial Overview - Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-bold text-gray-800">Financial Overview</h2>
            <div className="flex bg-gray-100 p-1 rounded-lg">
              {["Daily", "Weekly", "Monthly"].map((t) => (
                <button
                  key={t}
                  onClick={() => setTimeframe(t)}
                  className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all ${
                    timeframe === t 
                      ? "bg-white text-gray-800 shadow-sm" 
                      : "text-gray-500 hover:text-gray-800"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
          
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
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
                    borderRadius: '12px', 
                    border: 'none', 
                    boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' 
                  }}
                />
                <Area 
                  type="monotone" 
                  dataKey="income" 
                  stroke="#10b981" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorIncome)" 
                />
                <Area 
                  type="monotone" 
                  dataKey="expense" 
                  stroke="#f43f5e" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorExpense)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Transactions Panel */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-800">Recent Activity</h2>
            <Link to="/transactions" className="text-sm font-medium text-sunset-peach hover:underline">
              View All
            </Link>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto custom-scrollbar max-h-[350px] pr-2">
            {data.transactions.length > 0 ? (
              data.transactions.slice(0, 5).map((t, idx) => (
                <motion.div 
                  key={t._id || idx} 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="flex items-center gap-4 group"
                >
                  <div className={`p-3 rounded-xl ${
                    t.type === 'income' ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"
                  }`}>
                    {t.type === 'income' ? <ArrowUpRight size={20} /> : <ArrowDownLeft size={20} />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-gray-800 truncate">{t.description}</p>
                    <p className="text-xs text-gray-500">{new Date(t.date).toLocaleDateString()}</p>
                  </div>
                  <p className={`font-bold ${
                    t.type === 'income' ? "text-emerald-600" : "text-rose-600"
                  }`}>
                    {t.type === 'income' ? "+" : "-"}${t.amount.toLocaleString()}
                  </p>
                </motion.div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center text-gray-300 mb-4">
                  <Search size={32} />
                </div>
                <p className="text-gray-500 font-medium">No transactions found</p>
                <p className="text-xs text-gray-400">Start by adding your first transaction</p>
              </div>
            )}
          </div>

          <div className="mt-6 p-4 bg-gray-50 rounded-xl border border-dashed border-gray-200">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-sunset-gradient flex items-center justify-center text-white text-xs">
                AI
              </div>
              <p className="text-xs text-gray-600 leading-tight">
                Your spending is 12% lower than last month. Keep it up!
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
