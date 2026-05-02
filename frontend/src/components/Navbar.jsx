import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronDown, LogOut, Bell, Search, User, Settings } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const Navbar = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const initials = useMemo(() => {
    const name = user?.name || user?.email || "";
    const parts = name.trim().split(/\s+/).filter(Boolean);
    const first = parts[0]?.[0] ?? "U";
    const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
    return (first + last).toUpperCase();
  }, [user]);

  return (
    <header className="h-20 flex items-center justify-between px-8 bg-transparent sticky top-0 z-20 backdrop-blur-sm">
      {/* Left: Search Bar (Placeholder) */}
      <div className="hidden md:flex items-center gap-3 bg-white/50 border border-gray-100 px-4 py-2 rounded-xl focus-within:ring-2 focus-within:ring-sunset-pink/20 transition-all">
        <Search size={18} className="text-gray-400" />
        <input 
          type="text" 
          placeholder="Search transactions..." 
          className="bg-transparent border-none outline-none text-sm text-gray-600 placeholder:text-gray-400 w-64"
        />
      </div>

      {/* Right: Actions & Profile */}
      <div className="flex items-center gap-6 ml-auto">
        {/* Notifications */}
        <button className="relative p-2 text-gray-500 hover:text-sunset-peach transition-colors">
          <Bell size={22} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-sunset-pink rounded-full border-2 border-white"></span>
        </button>

        {/* User Dropdown */}
        <div className="relative">
          <button
            onClick={() => setOpen(!open)}
            className="flex items-center gap-3 p-1.5 rounded-full hover:bg-white/80 transition-all border border-transparent hover:border-gray-100"
          >
            <div className="w-9 h-9 rounded-full bg-sunset-gradient flex items-center justify-center text-white text-sm font-bold shadow-sm">
              {initials}
            </div>
            <ChevronDown size={16} className={`text-gray-400 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
          </button>

          <AnimatePresence>
            {open && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="absolute right-0 mt-3 w-56 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 overflow-hidden"
              >
                <div className="px-4 py-3 border-b border-gray-50">
                  <p className="text-sm font-bold text-gray-800">{user?.name || "User"}</p>
                  <p className="text-xs text-gray-500 truncate">{user?.email || ""}</p>
                </div>
                
                <div className="p-1">
                  <button className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 rounded-lg transition-colors">
                    <User size={16} />
                    My Profile
                  </button>
                  <button className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 rounded-lg transition-colors">
                    <Settings size={16} />
                    Settings
                  </button>
                  <div className="h-px bg-gray-50 my-1 mx-2" />
                  <button
                    onClick={() => {
                      setOpen(false);
                      onLogout();
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2 text-sm text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                  >
                    <LogOut size={16} />
                    Logout
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
