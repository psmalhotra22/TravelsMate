
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  UserRound,
  MapPin,
  Users,
  Wallet,
  Save,
  RotateCcw,
  CheckCircle2,
  LogOut,
} from "lucide-react";
import { useAuth } from "../AuthContext";
import "../App.css";

interface AppSettings {
  employeeName: string;
  employeeId: string;
  location: string;
  rmName: string;
  rmEmployeeId: string;
  rhsName: string;
  rhsEmployeeId: string;
  ratePerKm: number;
  monthlyLimit: number;
}

const SETTINGS_KEY = "travelmate_app_settings";

const DEFAULT_SETTINGS: AppSettings = {
  employeeName: "",
  employeeId: "",
  location: "",
  rmName: "",
  rmEmployeeId: "",
  rhsName: "",
  rhsEmployeeId: "",
  ratePerKm: 5,
  monthlyLimit: 3000,
};

export default function Settings() {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [saved, setSaved] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const navigate = useNavigate();
  const { logout } = useAuth();

  useEffect(() => {
    try {
      const stored = localStorage.getItem(SETTINGS_KEY);

      if (stored) {
        const parsed = JSON.parse(stored);
        setSettings({ ...DEFAULT_SETTINGS, ...parsed });
      }
    } catch {
      console.error("Unable to load TravelMate settings.");
    }
  }, []);

  const updateField = (
    field: keyof AppSettings,
    value: string | number
  ) => {
    setSettings((previous) => ({
      ...previous,
      [field]: value,
    }));
    setSaved(false);
  };

  const handleSave = () => {
    if (!settings.employeeName.trim()) {
      alert("Please enter Employee Name.");
      return;
    }

    if (!settings.employeeId.trim()) {
      alert("Please enter Employee ID.");
      return;
    }

    if (!settings.location.trim()) {
      alert("Please enter Location.");
      return;
    }

    if (settings.ratePerKm <= 0 || settings.monthlyLimit <= 0) {
      alert("Rate per KM and Monthly Limit must be greater than zero.");
      return;
    }

    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));

    localStorage.setItem(
      "travelmate_rate_per_km",
      String(settings.ratePerKm)
    );

    localStorage.setItem(
      "travelmate_monthly_limit",
      String(settings.monthlyLimit)
    );

    window.dispatchEvent(new Event("travelmate-settings-updated"));

    setSaved(true);
  };

  const handleReset = () => {
    const confirmed = window.confirm(
      "Are you sure you want to reset all settings?"
    );

    if (!confirmed) return;

    setSettings(DEFAULT_SETTINGS);
    localStorage.removeItem(SETTINGS_KEY);
    localStorage.setItem("travelmate_rate_per_km", "5");
    localStorage.setItem("travelmate_monthly_limit", "3000");

    window.dispatchEvent(new Event("travelmate-settings-updated"));

    setSaved(false);
  };

  const handleLogout = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to logout?"
    );

    if (!confirmed) return;

    setLoggingOut(true);

    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
      alert("Logout failed. Please try again.");
      setLoggingOut(false);
    }
  };

  const inputClass = "settings-input";

  return (
    <div className="page-container settings-page">
      <div className="page-heading">
        <div>
          <span className="page-eyebrow">PREFERENCES</span>
          <h1>Settings</h1>
          <p>
            Manage your employee profile and travel reimbursement details.
          </p>
        </div>
      </div>

      <div className="settings-layout">
        <section className="settings-card">
          <div className="settings-section-heading">
            <div className="settings-icon">
              <UserRound size={20} />
            </div>
            <div>
              <h2>Employee Details</h2>
              <p>Your personal information for claim vouchers.</p>
            </div>
          </div>

          <div className="settings-form-grid">
            <label className="settings-field">
              Employee Name *
              <input
                className={inputClass}
                value={settings.employeeName}
                onChange={(e) =>
                  updateField("employeeName", e.target.value)
                }
                placeholder="Enter full name"
              />
            </label>

            <label className="settings-field">
              Employee ID *
              <input
                className={inputClass}
                value={settings.employeeId}
                onChange={(e) =>
                  updateField("employeeId", e.target.value)
                }
                placeholder="Enter employee ID"
              />
            </label>

            <label className="settings-field settings-full-width">
              <span>
                <MapPin size={15} /> Location *
              </span>
              <input
                className={inputClass}
                value={settings.location}
                onChange={(e) =>
                  updateField("location", e.target.value)
                }
                placeholder="Enter your branch / city"
              />
            </label>
          </div>
        </section>

        <section className="settings-card">
          <div className="settings-section-heading">
            <div className="settings-icon">
              <Users size={20} />
            </div>
            <div>
              <h2>Reporting & Approval Details</h2>
              <p>
                Details displayed in the claim voucher approval section.
              </p>
            </div>
          </div>

          <div className="settings-form-grid">
            <label className="settings-field">
              RM Name
              <input
                className={inputClass}
                value={settings.rmName}
                onChange={(e) =>
                  updateField("rmName", e.target.value)
                }
                placeholder="Enter RM name"
              />
            </label>

            <label className="settings-field">
              RM Employee ID
              <input
                className={inputClass}
                value={settings.rmEmployeeId}
                onChange={(e) =>
                  updateField("rmEmployeeId", e.target.value)
                }
                placeholder="Enter RM employee ID"
              />
            </label>

            <label className="settings-field">
              RHS Name
              <input
                className={inputClass}
                value={settings.rhsName}
                onChange={(e) =>
                  updateField("rhsName", e.target.value)
                }
                placeholder="Enter RHS name"
              />
            </label>

            <label className="settings-field">
              RHS Employee ID
              <input
                className={inputClass}
                value={settings.rhsEmployeeId}
                onChange={(e) =>
                  updateField("rhsEmployeeId", e.target.value)
                }
                placeholder="Enter RHS employee ID"
              />
            </label>
          </div>
        </section>

        <section className="settings-card">
          <div className="settings-section-heading">
            <div className="settings-icon">
              <Wallet size={20} />
            </div>
            <div>
              <h2>Travel Allowance Settings</h2>
              <p>Configure your reimbursement calculation.</p>
            </div>
          </div>

          <div className="settings-form-grid">
            <label className="settings-field">
              Rate per KM (₹)
              <input
                className={inputClass}
                type="number"
                min="0.01"
                step="0.01"
                value={settings.ratePerKm}
                onChange={(e) =>
                  updateField("ratePerKm", Number(e.target.value))
                }
              />
            </label>

            <label className="settings-field">
              Monthly Limit (₹)
              <input
                className={inputClass}
                type="number"
                min="1"
                step="1"
                value={settings.monthlyLimit}
                onChange={(e) =>
                  updateField("monthlyLimit", Number(e.target.value))
                }
              />
            </label>
          </div>
        </section>

        <div className="settings-actions">
          <button
            className="settings-logout-btn"
            onClick={handleLogout}
            disabled={loggingOut}
            type="button"
          >
            <LogOut size={17} />
            {loggingOut ? "Logging out..." : "Logout"}
          </button>

          <button
            className="settings-reset-btn"
            onClick={handleReset}
            type="button"
          >
            <RotateCcw size={17} />
            Reset
          </button>

          <button
            className="settings-save-btn"
            onClick={handleSave}
            type="button"
          >
            {saved ? (
              <CheckCircle2 size={18} />
            ) : (
              <Save size={18} />
            )}
            {saved ? "Settings Saved" : "Save Settings"}
          </button>
        </div>
      </div>
    </div>
  );
}
