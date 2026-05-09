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
  DollarSign,
  Loader2,
} from "lucide-react";
import { api } from "../lib/api";
import { motion } from "framer-motion";
import { useAuthStore } from "../store/authStore";
import { useNavigate } from "react-router-dom";

const Profile = () => {
  const storeUser = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const navigate = useNavigate();

  // ── State ────────────────────────────────────────────────────────
  const [profileForm, setProfileForm] = useState({ name: "", email: "" });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [summary, setSummary] = useState({ income: 0, expense: 0, balance: 0 });
  const [profileImage, setProfileImage] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);
  const fileInputRef = React.useRef(null);

  const [loadingPage, setLoadingPage] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [profileMsg, setProfileMsg] = useState({ type: "", text: "" });
  const [passwordMsg, setPasswordMsg] = useState({ type: "", text: "" });

  // ── Fetch on mount ───────────────────────────────────────────────
  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [meRes, summaryRes] = await Promise.all([
          api.get("/auth/me"),
          api.get("/transaction/summary"),
        ]);

        if (meRes.data?.success) {
          const u = meRes.data.user;
          setProfileForm({ name: u.name || "", email: u.email || "" });
        }

        if (summaryRes.data?.success) {
          const { totalIncome, totalExpense, balance } = summaryRes.data.data;
          setSummary({
            income: totalIncome || 0,
            expense: totalExpense || 0,
            balance: balance || 0,
          });
        }
      } catch (err) {
        console.error("Profile fetch error:", err);
      } finally {
        setLoadingPage(false);
      }
    };

    fetchAll();
  }, []);

  // ── Helpers ──────────────────────────────────────────────────────
  const initials = useMemo(() => {
    const name = profileForm.name || storeUser?.name || storeUser?.email || "U";
    const parts = name.trim().split(/\s+/).filter(Boolean);
    const first = parts[0]?.[0] ?? "U";
    const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
    return (first + last).toUpperCase();
  }, [profileForm.name, storeUser]);

  const showMsg = (setter, type, text) => {
    setter({ type, text });
    setTimeout(() => setter({ type: "", text: "" }), 4000);
  };

  // ── Handlers ─────────────────────────────────────────────────────
  const handleProfileChange = (e) => {
    setProfileForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfileImage(file);
      setPreviewImage(URL.createObjectURL(file));
    }
  };

  const handlePasswordChange = (e) => {
    setPasswordForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleUpdateProfile = async () => {
    if (!profileForm.name.trim() || !profileForm.email.trim()) {
      return showMsg(setProfileMsg, "error", "Name and email are required.");
    }
    setSavingProfile(true);
    try {
      const formData = new FormData();
      formData.append("name", profileForm.name);
      formData.append("email", profileForm.email);
      if (profileImage) {
        formData.append("profileImage", profileImage);
      }

      const res = await api.put("/auth/update", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      if (res.data?.success) {
        showMsg(setProfileMsg, "success", "Profile updated successfully!");
        useAuthStore.getState().setUser(res.data.user);
      } else {
        showMsg(setProfileMsg, "error", res.data?.message || "Update failed.");
      }
    } catch (err) {
      showMsg(
        setProfileMsg,
        "error",
        err.response?.data?.message || "Failed to update profile."
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async () => {
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      return showMsg(setPasswordMsg, "error", "New passwords do not match.");
    }
    if (passwordForm.newPassword.length < 8) {
      return showMsg(
        setPasswordMsg,
        "error",
        "New password must be at least 8 characters."
      );
    }
    setSavingPassword(true);
    try {
      const res = await api.put("/auth/password", {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      if (res.data?.success) {
        showMsg(setPasswordMsg, "success", "Password changed successfully!");
        setPasswordForm({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
      } else {
        showMsg(setPasswordMsg, "error", res.data?.message || "Change failed.");
      }
    } catch (err) {
      showMsg(
        setPasswordMsg,
        "error",
        err.response?.data?.message || "Failed to change password."
      );
    } finally {
      setSavingPassword(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // ── Loading / empty states ────────────────────────────────────────
  if (loadingPage) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-12 h-12 border-4 border-pink-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // ── Render ────────────────────────────────────────────────────────
  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* ── Profile Header ── */}
      <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-modern-gradient opacity-[0.05] -mr-32 -mt-32 rounded-full" />
        <div className="flex flex-col md:flex-row items-center gap-8 relative z-10">
          {/* Avatar */}
          <div className="relative group">
            <div className="w-32 h-32 rounded-full bg-modern-gradient p-1 shadow-lg shadow-purple-500/20">
              <div className="w-full h-full rounded-full bg-white flex items-center justify-center text-pink-500 text-4xl font-bold overflow-hidden border-4 border-white">
                {previewImage || storeUser?.profileImage ? (
                  <img src={previewImage || `http://localhost:4000${storeUser.profileImage}`} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  initials
                )}
              </div>
            </div>
            <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageChange} />
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="absolute bottom-0 right-0 p-2 bg-white rounded-full shadow-md border border-gray-100 text-gray-500 hover:text-pink-500 transition-all transform group-hover:scale-110"
            >
              <Camera size={18} />
            </button>
          </div>

          {/* Name / email */}
          <div className="text-center md:text-left space-y-1">
            <div className="flex items-center justify-center md:justify-start gap-2">
              <h1 className="text-3xl font-bold text-gray-800">
                {profileForm.name || storeUser?.name || "User"}
              </h1>
              <CheckCircle size={20} className="text-blue-500" />
            </div>
            <p className="text-gray-500 font-medium">
              {profileForm.email || storeUser?.email || "No email"}
            </p>
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mt-4">
              <span className="px-4 py-1.5 bg-purple-500/10 text-pink-500 rounded-full text-xs font-bold">
                Premium Account
              </span>
              <button
                onClick={handleLogout}
                className="px-6 py-1.5 bg-gray-800 text-white rounded-full text-xs font-bold shadow-md hover:bg-gray-900 transition-colors"
              >
                Logout
              </button>
            </div>
          </div>

          {/* Stats */}
          <div className="md:ml-auto grid grid-cols-3 gap-6">
            {[
              { label: "Income", value: `$${summary.income.toLocaleString()}`, icon: ArrowUpRight, color: "text-emerald-500" },
              { label: "Expense", value: `$${summary.expense.toLocaleString()}`, icon: ArrowDownLeft, color: "text-rose-500" },
              { label: "Balance", value: `$${summary.balance.toLocaleString()}`, icon: Wallet, color: "text-blue-500" },
            ].map((stat, i) => (
              <div key={i} className="text-center md:text-right">
                <p className="text-[10px] uppercase tracking-wider font-bold text-gray-400 mb-1">
                  {stat.label}
                </p>
                <span className="text-sm font-bold text-gray-800">{stat.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* ── Personal Info ── */}
        <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-gray-50">
            <div className="p-2.5 bg-orange-50 text-orange-500 rounded-xl">
              <User size={20} />
            </div>
            <h2 className="text-xl font-bold text-gray-800">Personal Information</h2>
          </div>

          {profileMsg.text && (
            <p
              className={`text-sm font-medium px-4 py-2 rounded-xl ${
                profileMsg.type === "success"
                  ? "bg-emerald-50 text-emerald-600"
                  : "bg-rose-50 text-rose-600"
              }`}
            >
              {profileMsg.text}
            </p>
          )}

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-500 ml-1">Full Name</label>
              <div className="relative">
                <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  name="name"
                  value={profileForm.name}
                  onChange={handleProfileChange}
                  className="w-full pl-12 pr-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-pink-500/20 outline-none transition-all text-gray-700 font-medium"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-500 ml-1">Email Address</label>
              <div className="relative">
                <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="email"
                  name="email"
                  value={profileForm.email}
                  onChange={handleProfileChange}
                  className="w-full pl-12 pr-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-pink-500/20 outline-none transition-all text-gray-700 font-medium"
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
                  className="w-full pl-12 pr-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-pink-500/20 outline-none transition-all text-gray-700 font-medium"
                />
              </div>
            </div>

            <button
              onClick={handleUpdateProfile}
              disabled={savingProfile}
              className="w-full py-4 bg-modern-gradient text-white rounded-xl font-bold shadow-lg shadow-purple-500/20 hover:opacity-90 transition-opacity active:scale-[0.98] mt-4 flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {savingProfile && <Loader2 size={18} className="animate-spin" />}
              {savingProfile ? "Saving…" : "Update Profile"}
            </button>
          </div>
        </div>

        {/* ── Security / Password ── */}
        <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-gray-50">
            <div className="p-2.5 bg-rose-50 text-rose-500 rounded-xl">
              <Shield size={20} />
            </div>
            <h2 className="text-xl font-bold text-gray-800">Security Settings</h2>
          </div>

          {passwordMsg.text && (
            <p
              className={`text-sm font-medium px-4 py-2 rounded-xl ${
                passwordMsg.type === "success"
                  ? "bg-emerald-50 text-emerald-600"
                  : "bg-rose-50 text-rose-600"
              }`}
            >
              {passwordMsg.text}
            </p>
          )}

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-500 ml-1">Current Password</label>
              <div className="relative">
                <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="password"
                  name="currentPassword"
                  value={passwordForm.currentPassword}
                  onChange={handlePasswordChange}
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
                  name="newPassword"
                  value={passwordForm.newPassword}
                  onChange={handlePasswordChange}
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
                  name="confirmPassword"
                  value={passwordForm.confirmPassword}
                  onChange={handlePasswordChange}
                  placeholder="••••••••"
                  className="w-full pl-12 pr-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-rose-200 outline-none transition-all text-gray-700 font-medium"
                />
              </div>
            </div>

            <button
              onClick={handleChangePassword}
              disabled={savingPassword}
              className="w-full py-4 bg-gray-800 text-white rounded-xl font-bold shadow-xl hover:bg-gray-900 transition-colors active:scale-[0.98] mt-4 flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {savingPassword && <Loader2 size={18} className="animate-spin" />}
              {savingPassword ? "Changing…" : "Change Password"}
            </button>
          </div>
        </div>
      </div>

      {/* ── Preferences ── */}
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
