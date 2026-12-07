
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  MapPin,
  Route,
  IndianRupee,
  Save,
  RotateCcw,
  FileText,
  Car,
} from "lucide-react";
import {
  DEFAULT_RATE_PER_KM,
  DEFAULT_MONTHLY_LIMIT,
  TRAVEL_STORAGE_KEY,
  type TravelRecord,
} from "../types/travel";

function getLocalDate() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getStoredRecords(): TravelRecord[] {
  try {
    const stored = localStorage.getItem(TRAVEL_STORAGE_KEY);
    return stored ? JSON.parse(stored) as TravelRecord[] : [];
  } catch {
    return [];
  }
}

export default function AddTravel() {
  const navigate = useNavigate();

  const [date, setDate] = useState(getLocalDate);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [purpose, setPurpose] = useState("");
  const [distance, setDistance] = useState("");
  const [travelMode, setTravelMode] = useState("Two Wheeler");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  const ratePerKm = useMemo(() => {
    const saved = localStorage.getItem("travelmate_rate_per_km");
    const value = Number(saved);
    return value > 0 ? value : DEFAULT_RATE_PER_KM;
  }, []);

  const monthlyLimit = useMemo(() => {
    const saved = localStorage.getItem("travelmate_monthly_limit");
    const value = Number(saved);
    return value > 0 ? value : DEFAULT_MONTHLY_LIMIT;
  }, []);

  const calculatedAmount = Number(distance) * ratePerKm;

  const monthlyUsed = useMemo(() => {
    const month = date.slice(0, 7);

    return getStoredRecords()
      .filter((record) => record.date.startsWith(month))
      .reduce((total, record) => total + Number(record.eligibleAmount || 0), 0);
  }, [date]);

  const remainingLimit = Math.max(0, monthlyLimit - monthlyUsed);

  const eligibleAmount = Math.min(calculatedAmount, remainingLimit);

  const handleReset = () => {
    setDate(getLocalDate());
    setFrom("");
    setTo("");
    setPurpose("");
    setDistance("");
    setTravelMode("Two Wheeler");
    setNotes("");
    setError("");
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    const km = Number(distance);

    if (!from.trim() || !to.trim() || !purpose.trim()) {
      setError("Please complete all required fields.");
      return;
    }

    if (!Number.isFinite(km) || km <= 0) {
      setError("Please enter a valid distance greater than 0 KM.");
      return;
    }

    if (new Date(`${date}T00:00:00`) > new Date(`${getLocalDate()}T23:59:59`)) {
      setError("Travel date cannot be in the future.");
      return;
    }

    const record: TravelRecord = {
      id: crypto.randomUUID(),
      date,
      from: from.trim(),
      to: to.trim(),
      purpose: purpose.trim(),
      distance: km,
      travelMode,
      notes: notes.trim(),
      amount: Number(calculatedAmount.toFixed(2)),
      eligibleAmount: Number(eligibleAmount.toFixed(2)),
      createdAt: new Date().toISOString(),
    };

    try {
      const records = getStoredRecords();
      localStorage.setItem(
        TRAVEL_STORAGE_KEY,
        JSON.stringify([record, ...records])
      );

      window.dispatchEvent(new Event("travelmate-records-updated"));
      navigate("/travel/history");
    } catch {
      setError("Unable to save travel entry. Please try again.");
    }
  };

  return (
    <div className="travel-form-page">
      <div className="travel-form-heading">
        <div>
          <button
            type="button"
            className="back-link"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft size={17} />
            Back
          </button>

          <span className="eyebrow">TRAVEL MANAGEMENT</span>
          <h2>Add Travel Entry</h2>
          <p>Record your journey and calculate reimbursement.</p>
        </div>
      </div>

      <form className="travel-form-layout" onSubmit={handleSubmit}>
        <div className="travel-form-main">
          <section className="content-card form-card">
            <div className="form-section-heading">
              <div className="form-section-icon">
                <MapPin size={19} />
              </div>
              <div>
                <h3>Journey Details</h3>
                <p>Enter the basic details of your journey.</p>
              </div>
            </div>

            <div className="form-fields">
              <div className="form-field full-width">
                <label htmlFor="travel-date">Travel Date *</label>
                <div className="field-with-icon">
                  <CalendarDays size={18} />
                  <input
                    id="travel-date"
                    type="date"
                    value={date}
                    max={getLocalDate()}
                    onChange={(event) => setDate(event.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-field">
                <label htmlFor="travel-from">From *</label>
                <div className="field-with-icon">
                  <MapPin size={18} />
                  <input
                    id="travel-from"
                    type="text"
                    placeholder="Starting location"
                    value={from}
                    onChange={(event) => setFrom(event.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-field">
                <label htmlFor="travel-to">To *</label>
                <div className="field-with-icon">
                  <MapPin size={18} />
                  <input
                    id="travel-to"
                    type="text"
                    placeholder="Destination"
                    value={to}
                    onChange={(event) => setTo(event.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-field">
                <label htmlFor="travel-purpose">Purpose of Visit *</label>
                <div className="field-with-icon">
                  <FileText size={18} />
                  <select
                    id="travel-purpose"
                    value={purpose}
                    onChange={(event) => setPurpose(event.target.value)}
                    required
                  >
                    <option value="">Select purpose</option>
                    <option value="Customer Visit">Customer Visit</option>
                    <option value="Business Development">Business Development</option>
                    <option value="Document Collection">Document Collection</option>
                    <option value="Document Verification">Document Verification</option>
                    <option value="Collection">Collection</option>
                    <option value="Office Work">Office Work</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div className="form-field">
                <label htmlFor="travel-mode">Travel Mode</label>
                <div className="field-with-icon">
                  <Car size={18} />
                  <select
                    id="travel-mode"
                    value={travelMode}
                    onChange={(event) => setTravelMode(event.target.value)}
                  >
                    <option>Two Wheeler</option>
                    <option>Four Wheeler</option>
                    <option>Public Transport</option>
                    <option>Other</option>
                  </select>
                </div>
              </div>

              <div className="form-field full-width">
                <label htmlFor="travel-distance">Distance (KM) *</label>
                <div className="field-with-icon">
                  <Route size={18} />
                  <input
                    id="travel-distance"
                    type="number"
                    min="0.1"
                    step="0.1"
                    placeholder="Enter total distance in kilometres"
                    value={distance}
                    onChange={(event) => setDistance(event.target.value)}
                    required
                  />
                </div>
                <span className="field-hint">
                  Enter the total journey distance manually.
                </span>
              </div>

              <div className="form-field full-width">
                <label htmlFor="travel-notes">Additional Notes</label>
                <textarea
                  id="travel-notes"
                  rows={4}
                  placeholder="Add any additional details about this journey..."
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                />
              </div>
            </div>
          </section>

          {error && (
            <div className="form-error" role="alert">
              {error}
            </div>
          )}

          <div className="form-actions">
            <button
              type="button"
              className="reset-button"
              onClick={handleReset}
            >
              <RotateCcw size={17} />
              Reset Form
            </button>

            <button type="submit" className="primary-button">
              <Save size={18} />
              Save Travel Entry
            </button>
          </div>
        </div>

        <aside className="travel-form-sidebar">
          <section className="content-card calculation-card">
            <div className="calculation-heading">
              <div className="form-section-icon">
                <IndianRupee size={19} />
              </div>
              <div>
                <h3>Expense Summary</h3>
                <p>Automatic calculation</p>
              </div>
            </div>

            <div className="calculation-row">
              <span>Distance</span>
              <strong>{Number(distance) || 0} KM</strong>
            </div>

            <div className="calculation-row">
              <span>Rate per KM</span>
              <strong>₹{ratePerKm.toFixed(2)}</strong>
            </div>

            <div className="calculation-divider" />

            <div className="calculation-total">
              <span>Total Amount</span>
              <h2>₹{calculatedAmount.toFixed(2)}</h2>
            </div>

            <div className="eligible-box">
              <span>Eligible Reimbursement</span>
              <strong>₹{eligibleAmount.toFixed(2)}</strong>
            </div>

            <div className="calculation-note">
              <strong>Monthly limit: ₹{monthlyLimit.toLocaleString("en-IN")}</strong>
              <span>Remaining before this entry: ₹{remainingLimit.toFixed(2)}</span>
            </div>
          </section>

          <section className="info-card">
            <div className="info-card-icon">
              <IndianRupee size={19} />
            </div>
            <h4>Reimbursement Policy</h4>
            <p>
              The eligible amount is calculated using your per-kilometre rate
              and remaining monthly allowance.
            </p>
          </section>
        </aside>
      </form>
    </div>
  );
}
