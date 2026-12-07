import { Menu, Bell, Search } from "lucide-react";

interface HeaderProps {
  onMenuClick: () => void;
}

export default function Header({ onMenuClick }: HeaderProps) {
  return (
    <header className="top-header">
      <div className="header-left">
        <button className="menu-button" onClick={onMenuClick}>
          <Menu size={23} />
        </button>

        <div>
          <h1>Overview</h1>
          <p>Welcome back! Here's your travel summary.</p>
        </div>
      </div>

      <div className="header-actions">
        <button className="header-icon" aria-label="Search">
          <Search size={19} />
        </button>

        <button className="header-icon" aria-label="Notifications">
          <Bell size={19} />
        </button>

        <div className="header-avatar">PS</div>
      </div>
    </header>
  );
}