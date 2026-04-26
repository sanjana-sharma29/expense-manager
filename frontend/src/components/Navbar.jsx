import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronDown, LogOut } from "lucide-react";
import { navbarStyles } from "../assets/dummyStyle";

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
    <header className={navbarStyles.header}>
      <div className={navbarStyles.container}>
        <button
          type="button"
          onClick={() => navigate("/")}
          className={navbarStyles.logoContainer}
          aria-label="Go to dashboard"
        >
          <span className={navbarStyles.logoText}>Expense Manager</span>
        </button>

        <nav className="flex items-center gap-3">
          <Link
            to="/transactions"
            className="text-sm font-medium text-gray-700 hover:text-gray-900 hover:underline underline-offset-4"
          >
            Transactions
          </Link>
          <Link
            to="/ai-insights"
            className="text-sm font-medium text-gray-700 hover:text-gray-900 hover:underline underline-offset-4"
          >
            AI Insights
          </Link>

          {user ? (
            <div className={navbarStyles.userContainer}>
              <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                className={navbarStyles.userButton}
                aria-haspopup="menu"
                aria-expanded={open}
              >
                <div className="relative">
                  <div className={navbarStyles.userAvatar}>{initials}</div>
                  <div className={navbarStyles.statusIndicator} />
                </div>
                <div className={navbarStyles.userTextContainer}>
                  <div className={navbarStyles.userName}>{user?.name || "User"}</div>
                  <div className={navbarStyles.userEmail}>{user?.email || ""}</div>
                </div>
                <ChevronDown className={navbarStyles.chevronIcon(open)} />
              </button>

              {open && (
                <div role="menu" className={navbarStyles.dropdownMenu}>
                  <div className={navbarStyles.dropdownHeader}>
                    <div className="flex items-center gap-3">
                      <div className={navbarStyles.dropdownAvatar}>{initials}</div>
                      <div className="min-w-0">
                        <div className={navbarStyles.dropdownName}>{user?.name || "User"}</div>
                        <div className={navbarStyles.dropdownEmail}>{user?.email || ""}</div>
                      </div>
                    </div>
                  </div>

                  <div className={navbarStyles.menuItemBorder}>
                    <button
                      type="button"
                      className={navbarStyles.logoutButton}
                      onClick={() => {
                        setOpen(false);
                        onLogout?.();
                      }}
                      role="menuitem"
                    >
                      <LogOut className="w-4 h-4" />
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="text-sm font-semibold text-blue-600 hover:text-blue-700"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="text-sm font-semibold text-gray-700 hover:text-gray-900"
              >
                Register
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
