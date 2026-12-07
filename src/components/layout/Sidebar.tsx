import {
  LayoutDashboard,
  PlusCircle,
  History,
  CalendarDays,
  Settings,
  Wallet,
  X,
} from "lucide-react";
import { NavLink } from "react-router-dom";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const menuItems = [
  { name: "Dashboard", path: "/", icon: LayoutDashboard },
  { name: "Add Travel", path: "/travel/add", icon: PlusCircle },
  { name: "Travel History", path: "/travel/history", icon: History },
  { name: "Monthly Reports", path: "/reports", icon: CalendarDays },
  { name: "Settings", path: "/settings", icon: Settings },
];

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  return (
    <>
      {isOpen && (
        <div className="sidebar-overlay" onClick={onClose} />
      )}

      <aside className={`sidebar ${isOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-brand">
          <div className="brand-icon">
            <Wallet size={23} />
          </div>

          <div>
            <h2>TravelMate</h2>
            <span>Expense Manager</span>
          </div>

          <button className="mobile-close" onClick={onClose}>
            <X size={21} />
          </button>
        </div>

        <div className="sidebar-section-label">WORKSPACE</div>

        <nav className="sidebar-nav">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/"}
                onClick={onClose}
                className={({ isActive }) =>
                  `nav-link ${isActive ? "active" : ""}`
                }
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="profile-avatar">PS</div>
          <div>
            <strong>Parminder Singh</strong>
            <span>TravelMate Creator</span>
          </div>
        </div>
      </aside>
    </>
  );
}