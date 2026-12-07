
import {
  IndianRupee,
  Route,
  Wallet,
  MapPin,
  Plus,
  ArrowUpRight,
} from "lucide-react";
import { Link } from "react-router-dom";
import InstallAppButton from "../components/InstallAppButton";

const stats = [
  {
    title: "Total Distance",
    value: "0 KM",
    description: "Distance travelled this month",
    icon: Route,
    color: "blue",
  },
  {
    title: "Total Expenses",
    value: "₹0",
    description: "Your monthly travel expenses",
    icon: IndianRupee,
    color: "purple",
  },
  {
    title: "Eligible Amount",
    value: "₹0",
    description: "Amount eligible for reimbursement",
    icon: Wallet,
    color: "green",
  },
  {
    title: "Total Trips",
    value: "0",
    description: "Trips recorded this month",
    icon: MapPin,
    color: "orange",
  },
];

export default function Dashboard() {
  return (
    <div className="dashboard-page">
      {/* Dashboard Heading */}
      <div className="page-heading">
        <div>
          <span className="page-eyebrow">OVERVIEW</span>
          <h1>Dashboard</h1>
          <p>Manage your travel expenses.</p>
        </div>

        <div className="dashboard-header-actions">
          <InstallAppButton />

          <Link
            to="/travel/add"
            className="primary-button"
          >
            <Plus size={19} />
            Add New Travel
          </Link>
        </div>
      </div>

      {/* Dashboard Statistics */}
      <section className="stats-grid">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div className="stat-card" key={stat.title}>
              <div className="stat-card-top">
                <div className={`stat-icon ${stat.color}`}>
                  <Icon size={22} />
                </div>

                <ArrowUpRight
                  size={18}
                  className="stat-arrow"
                />
              </div>

              <p className="stat-title">{stat.title}</p>
              <h3>{stat.value}</h3>

              <span className="stat-description">
                {stat.description}
              </span>
            </div>
          );
        })}
      </section>

      {/* Monthly Allowance and Quick Actions */}
      <section className="dashboard-grid">
        <div className="content-card allowance-card">
          <div className="card-heading">
            <div>
              <h3>Monthly Allowance</h3>
              <p>Your reimbursement limit overview</p>
            </div>

            <div className="small-icon">
              <Wallet size={19} />
            </div>
          </div>

          <div className="allowance-amount">
            <h2>₹3,000</h2>
            <span>Monthly Limit</span>
          </div>

          <div className="progress-track">
            <div className="progress-value" />
          </div>

          <div className="progress-labels">
            <span>₹0 Used</span>
            <span>₹3,000 Remaining</span>
          </div>
        </div>

        <div className="content-card quick-card">
          <h3>Quick Actions</h3>
          <p>Manage your travel activities.</p>

          <Link to="/travel/add" className="quick-action">
            <div className="quick-icon">
              <Plus size={19} />
            </div>

            <div>
              <strong>Add Travel Entry</strong>
              <span>Record a new journey</span>
            </div>

            <ArrowUpRight size={18} />
          </Link>

          <Link to="/reports" className="quick-action">
            <div className="quick-icon report-icon">
              <IndianRupee size={19} />
            </div>

            <div>
              <strong>View Monthly Report</strong>
              <span>Check your expenses</span>
            </div>

            <ArrowUpRight size={18} />
          </Link>
        </div>
      </section>

      {/* Recent Travel Entries */}
      <section className="content-card recent-card">
        <div className="card-heading">
          <div>
            <h3>Recent Travel Entries</h3>
            <p>Your latest recorded journeys</p>
          </div>

          <Link to="/travel/history" className="text-link">
            View All
          </Link>
        </div>

        <div className="empty-state">
          <div className="empty-icon">
            <Route size={28} />
          </div>

          <h3>No travel entries yet</h3>
          <p>Your recent journeys will appear here.</p>

          <Link
            to="/travel/add"
            className="secondary-button"
          >
            <Plus size={17} />
            Add Your First Travel
          </Link>
        </div>
      </section>
    </div>
  );
}
