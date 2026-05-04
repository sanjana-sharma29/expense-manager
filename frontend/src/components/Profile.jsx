import React, { useEffect, useState, useMemo } from "react";
import { 
  User, 
  Mail, 
  Phone, 
  Lock, 
  Camera, 
  Shield,
  Wallet,
  ArrowUpRight,
  ArrowDownLeft,
  ChevronRight,
  CheckCircle,
  DollarSign
} from "lucide-react";
import { api } from "../lib/api";
import { motion } from "framer-motion";
import { useAuthStore } from "../store/authStore";

const Profile = () => {
  const user = useAuthStore((s) => s.user);
  const [summary, setSummary] = useState({ income: 0, expense: 0, balance: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const response = await api.get("/transaction/summary");
        if (response.data?.success) {
          const { totalIncome, totalExpense, balance } = response.data.data;
          setSummary({ income: totalIncome || 0, expense: totalExpense || 0, balance: balance || 0 });
        }
      } catch (error) {
        console.error("Failed to fetch summary:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchSummary();
  }, []);

  const initials = useMemo(() => {
    const name = user?.name || user?.username || user?.email || "User";
    const parts = name.trim().split(/\s+/).filter(Boolean);
    const first = parts[0]?.[0] ?? "U";
    const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
    return (first + last).toUpperCase();
  }, [user]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-12 h-12 border-4 border-sunset-peach border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  // Fallback if user is somehow null despite being a protected route
  if (!user) {
    return (
      <div className="text-center py-20 bg-white rounded-3xl border border-gray-100 shadow-sm">
        <User size={48} className="mx-auto text-gray-300 mb-4" />
        <h2 className="text-xl font-bold text-gray-800">User not found</h2>
        <p className="text-gray-500">Please try logging in again.</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Profile Header */}
      <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-sunset-gradient opacity-[0.05] -mr-32 -mt-32 rounded-full" />
        <div className="flex flex-col md:flex-row items-center gap-8 relative z-10">
          <div className="relative group">
            <div className="w-32 h-32 rounded-full bg-sunset-gradient p-1 shadow-lg shadow-sunset-pink/20">
              <div className="w-full h-full rounded-full bg-white flex items-center justify-center text-sunset-peach text-4xl font-bold overflow-hidden border-4 border-white">
                {user?.avatar ? (
                  <img src={user.avatar} alt="Avatar" className="w-full h-full object-cover" />
                ) : initials}
              </div>
            </div>
            <button className="absolute bottom-0 right-0 p-2 bg-white rounded-full shadow-md border border-gray-100 text-gray-500 hover:text-sunset-peach transition-all transform group-hover:scale-110">
              <Camera size={18} />
            </button>
          </div>
          
          <div className="text-center md:text-left space-y-1">
            <div className="flex items-center justify-center md:justify-start gap-2">
              <h1 className="text-3xl font-bold text-gray-800">{user?.name || user?.username || "User"}</h1>
              <CheckCircle size={20} className="text-blue-500" />
            </div>
            <p className="text-gray-500 font-medium">{user?.email || "No email provided"}</p>
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mt-4">
              <span className="px-4 py-1.5 bg-sunset-pink/10 text-sunset-peach rounded-full text-xs font-bold">
                Premium Account
              </span>
              <button className="px-6 py-1.5 bg-sunset-gradient text-white rounded-full text-xs font-bold shadow-md hover:scale-105 transition-transform active:scale-95">
                Edit Profile
              </button>
            </div>
          </div>

          <div className="md:ml-auto grid grid-cols-3 gap-6">
            {[
              { label: "Income", value: `$${(summary.income || 0).toLocaleString()}`, icon: ArrowUpRight, color: "text-emerald-500" },
              { label: "Expense", value: `$${(summary.expense || 0).toLocaleString()}`, icon: ArrowDownLeft, color: "text-rose-500" },
              { label: "Balance", value: `$${(summary.balance || 0).toLocaleString()}`, icon: Wallet, color: "text-blue-500" },
            ].map((stat, i) => (
              <div key={i} className="text-center md:text-right">
                <p className="text-[10px] uppercase tracking-wider font-bold text-gray-400 mb-1">{stat.label}</p>
                <div className="flex items-center justify-center md:justify-end gap-1">
                  <span className={`text-sm font-bold text-gray-800`}>{stat.value}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Personal Info Section */}
        <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-gray-50">
            <div className="p-2.5 bg-orange-50 text-orange-500 rounded-xl">
              <User size={20} />
            </div>
            <h2 className="text-xl font-bold text-gray-800">Personal Information</h2>
          </div>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-500 ml-1">Full Name</label>
              <div className="relative">
                <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input 
                  type="text" 
                  defaultValue={user?.name || user?.username}
                  className="w-full pl-12 pr-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-sunset-peach/20 outline-none transition-all text-gray-700 font-medium"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-500 ml-1">Email Address</label>
              <div className="relative">
                <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input 
                  type="email" 
                  defaultValue={user?.email}
                  disabled
                  className="w-full pl-12 pr-4 py-3 bg-gray-100 border-none rounded-xl cursor-not-allowed text-gray-500 font-medium"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-500 ml-1">Phone Number</label>
              <div className="relative">
                <Phone size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input 
                  type="text" 
                  placeholder="+1 (555) 000-0000"
                  className="w-full pl-12 pr-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-sunset-peach/20 outline-none transition-all text-gray-700 font-medium"
                />
              </div>
            </div>

            <button className="w-full py-4 bg-sunset-gradient text-white rounded-xl font-bold shadow-lg shadow-sunset-pink/20 hover:opacity-90 transition-opacity active:scale-[0.98] mt-4">
              Update Profile
            </button>
          </div>
        </div>

        {/* Password Section */}
        <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-gray-50">
            <div className="p-2.5 bg-rose-50 text-rose-500 rounded-xl">
              <Shield size={20} />
            </div>
            <h2 className="text-xl font-bold text-gray-800">Security Settings</h2>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-500 ml-1">Current Password</label>
              <div className="relative">
                <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input 
                  type="password" 
                  placeholder="••••••••"
                  className="w-full pl-12 pr-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-rose-200 outline-none transition-all text-gray-700 font-medium"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-500 ml-1">New Password</label>
              <div className="relative">
                <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input 
                  type="password" 
                  placeholder="••••••••"
                  className="w-full pl-12 pr-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-rose-200 outline-none transition-all text-gray-700 font-medium"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-500 ml-1">Confirm New Password</label>
              <div className="relative">
                <CheckCircle size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input 
                  type="password" 
                  placeholder="••••••••"
                  className="w-full pl-12 pr-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-rose-200 outline-none transition-all text-gray-700 font-medium"
                />
              </div>
            </div>

            <button className="w-full py-4 bg-gray-800 text-white rounded-xl font-bold shadow-xl hover:bg-gray-900 transition-colors active:scale-[0.98] mt-4">
              Change Password
            </button>
          </div>
        </div>
      </div>

      {/* Preferences Section (Bonus) */}
      <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
        <h2 className="text-xl font-bold text-gray-800 mb-6">Account Preferences</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-gray-50 rounded-2xl flex items-center justify-between group hover:bg-white hover:shadow-md transition-all cursor-pointer">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-500 flex items-center justify-center">
                <DollarSign size={20} />
              </div>
              <div>
                <p className="font-bold text-gray-800">Currency</p>
                <p className="text-xs text-gray-400">USD ($)</p>
              </div>
            </div>
            <ChevronRight size={18} className="text-gray-300 group-hover:text-gray-600 transition-colors" />
          </div>
          
          <div className="p-4 bg-gray-50 rounded-2xl flex items-center justify-between group hover:bg-white hover:shadow-md transition-all cursor-pointer">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-500 flex items-center justify-center">
                <CheckCircle size={20} />
              </div>
              <div>
                <p className="font-bold text-gray-800">Two-Factor Auth</p>
                <p className="text-xs text-gray-400">Disabled</p>
              </div>
            </div>
            <ChevronRight size={18} className="text-gray-300 group-hover:text-gray-600 transition-colors" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
