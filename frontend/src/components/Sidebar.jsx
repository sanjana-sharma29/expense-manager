import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { 
  LayoutDashboard, 
  ArrowUpRight, 
  ArrowDownLeft, 
  User, 
  LogOut, 
  Wallet,
  Menu,
  X
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const Sidebar = ({ user, onLogout }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = React.useState(true);

  const menuItems = [
    { name: "Dashboard", path: "/", icon: LayoutDashboard },
    { name: "Income", path: "/income", icon: ArrowUpRight },
    { name: "Expenses", path: "/expenses", icon: ArrowDownLeft },
    { name: "Profile", path: "/profile", icon: User },
  ];

  const handleLogout = () => {
    onLogout();
    navigate("/login");
  };

  const isActive = (path) => location.pathname === path;

  return (
    <>
      {/* Mobile Toggle */}
      <button 
        className="fixed top-4 left-4 z-50 p-2 bg-white rounded-lg shadow-md lg:hidden"
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.aside
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed inset-y-0 left-0 z-40 w-72 bg-white border-r border-gray-100 flex flex-col shadow-xl lg:shadow-none"
          >
            {/* Logo Section */}
            <div className="p-8 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-sunset-gradient flex items-center justify-center text-white shadow-lg">
                <Wallet size={24} />
              </div>
              <span className="text-xl font-bold bg-clip-text text-transparent bg-sunset-gradient">
                FinTrack
              </span>
            </div>

            {/* User Profile Section */}
            <div className="px-8 py-6 border-y border-gray-50 bg-gray-50/50">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-sunset-gradient p-0.5">
                  <div className="w-full h-full rounded-full bg-white flex items-center justify-center text-sunset-peach font-bold text-lg overflow-hidden">
                    {user?.avatar ? (
                      <img src={user.avatar} alt="Avatar" className="w-full h-full object-cover" />
                    ) : (
                      user?.name?.charAt(0) || "U"
                    )}
                  </div>
                </div>
                <div className="overflow-hidden">
                  <p className="text-sm font-bold text-gray-800 truncate">{user?.name || "User Name"}</p>
                  <p className="text-xs text-gray-500 truncate">{user?.email || "user@example.com"}</p>
                </div>
              </div>
            </div>

            <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto custom-scrollbar">
              {menuItems.map((item) => (
                <motion.div
                  key={item.name}
                  whileHover={{ x: 5 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Link
                    to={item.path}
                    className={`flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-200 group ${
                      isActive(item.path)
                        ? "bg-sunset-gradient text-white shadow-md"
                        : "text-gray-500 hover:bg-sunset-pink/10 hover:text-sunset-peach"
                    }`}
                  >
                    <item.icon size={20} className={isActive(item.path) ? "text-white" : "group-hover:scale-110 transition-transform"} />
                    <span className="font-medium">{item.name}</span>
                  </Link>
                </motion.div>
              ))}
            </nav>

            {/* Logout Button */}
            <div className="p-6 mt-auto border-t border-gray-50">
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-4 px-4 py-3 text-gray-500 rounded-xl hover:bg-red-50 hover:text-red-600 transition-all duration-200 group"
              >
                <LogOut size={20} className="group-hover:translate-x-1 transition-transform" />
                <span className="font-medium">Logout</span>
              </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Overlay for mobile */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/20 backdrop-blur-sm z-30 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  );
};

export default Sidebar;
