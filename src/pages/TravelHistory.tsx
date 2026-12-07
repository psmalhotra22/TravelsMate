
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  CalendarDays,
  Route,
  IndianRupee,
  Pencil,
  Trash2,
  X,
  MapPin,
  Filter,
} from "lucide-react";
import {
  DEFAULT_MONTHLY_LIMIT,
  DEFAULT_RATE_PER_KM,
  TRAVEL_STORAGE_KEY,
  type TravelRecord,
} from "../types/travel";

function getRecords(): TravelRecord[] {
  try {
    const stored = localStorage.getItem(TRAVEL_STORAGE_KEY);
    return stored ? (JSON.parse(stored) as TravelRecord[]) : [];
  } catch {
    return [];
  }
}

function formatDate(value: string) {
  if (!value) return "—";

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getMonthName(value: string) {
  const [year, month] = value.split("-").map(Number);
  return new Date(year, month - 1).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });
}

export default function TravelHistory() {
  const [records, setRecords] = useState<TravelRecord[]>([]);
  const [search, setSearch] = useState("");
  const [selectedMonth, setSelectedMonth] = useState("all");
  const [editingRecord, setEditingRecord] = useState<TravelRecord | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editError, setEditError] = useState("");

  const [editForm, setEditForm] = useState({
    date: "",
    from: "",
    to: "",
    purpose: "",
    distance: "",
    travelMode: "Two Wheeler",
    notes: "",
  });

  useEffect(() => {
    const refreshRecords = () => setRecords(getRecords());

    refreshRecords();
    window.addEventListener("travelmate-records-updated", refreshRecords);
    window.addEventListener("storage", refreshRecords);

    return () => {
      window.removeEventListener("travelmate-records-updated", refreshRecords);
      window.removeEventListener("storage", refreshRecords);
    };
  }, []);

  const months = useMemo(() => {
    return Array.from(
      new Set(records.map((record) => record.date.slice(0, 7)))
    ).sort((a, b) => b.localeCompare(a));
  }, [records]);

  const filteredRecords = useMemo(() => {
    const query = search.trim().toLowerCase();

    return records
      .filter((record) => {
        const matchesMonth =
          selectedMonth === "all" || record.date.startsWith(selectedMonth);

        const searchableText = [
          record.from,
          record.to,
          record.purpose,
          record.travelMode,
          record.notes,
        ]
          .join(" ")
          .toLowerCase();

        return matchesMonth && searchableText.includes(query);
      })
      .sort((a, b) => b.date.localeCompare(a.date) ||
        b.createdAt.localeCompare(a.createdAt));
  }, [records, search, selectedMonth]);

  const totalDistance = filteredRecords.reduce(
    (sum, record) => sum + Number(record.distance || 0),
    0
  );

  const totalAmount = filteredRecords.reduce(
    (sum, record) => sum + Number(record.amount || 0),
    0
  );

  const totalEligible = filteredRecords.reduce(
    (sum, record) => sum + Number(record.eligibleAmount || 0),
    0
  );

  const saveRecords = (updatedRecords: TravelRecord[]) => {
    localStorage.setItem(TRAVEL_STORAGE_KEY, JSON.stringify(updatedRecords));
    setRecords(updatedRecords);
    window.dispatchEvent(new Event("travelmate-records-updated"));
  };

  const openEdit = (record: TravelRecord) => {
    setEditingRecord(record);
    setEditError("");

    setEditForm({
      date: record.date,
      from: record.from,
      to: record.to,
      purpose: record.purpose,
      distance: String(record.distance),
      travelMode: record.travelMode,
      notes: record.notes || "",
    });
  };

  const handleEditSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setEditError("");

    if (!editingRecord) return;

    const km = Number(editForm.distance);

    if (
      !editForm.from.trim() ||
      !editForm.to.trim() ||
      !editForm.purpose.trim()
    ) {
      setEditError("Please complete all required fields.");
      return;
    }

    if (!Number.isFinite(km) || km <= 0) {
      setEditError("Please enter a valid distance greater than 0 KM.");
      return;
    }

    const today = new Date();
    const todayString = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, "0"),
      String(today.getDate()).padStart(2, "0"),
    ].join("-");

    if (editForm.date > todayString) {
      setEditError("Travel date cannot be in the future.");
      return;
    }

    const rateValue = Number(localStorage.getItem("travelmate_rate_per_km"));
    const rate = rateValue > 0 ? rateValue : DEFAULT_RATE_PER_KM;

    const limitValue = Number(localStorage.getItem("travelmate_monthly_limit"));
    const limit = limitValue > 0 ? limitValue : DEFAULT_MONTHLY_LIMIT;

    const month = editForm.date.slice(0, 7);

    const usedByOtherRecords = records
      .filter(
        (record) =>
          record.id !== editingRecord.id && record.date.startsWith(month)
      )
      .reduce(
        (sum, record) => sum + Number(record.eligibleAmount || 0),
        0
      );

    const amount = Number((km * rate).toFixed(2));
    const eligibleAmount = Number(
      Math.min(amount, Math.max(0, limit - usedByOtherRecords)).toFixed(2)
    );

    const updatedRecord: TravelRecord = {
      ...editingRecord,
      ...editForm,
      from: editForm.from.trim(),
      to: editForm.to.trim(),
      purpose: editForm.purpose.trim(),
      distance: km,
      notes: editForm.notes.trim(),
      amount,
      eligibleAmount,
    };

    saveRecords(
      records.map((record) =>
        record.id === editingRecord.id ? updatedRecord : record
      )
    );

    setEditingRecord(null);
  };

  const handleDelete = () => {
    if (!deleteId) return;

    saveRecords(records.filter((record) => record.id !== deleteId));
    setDeleteId(null);
  };

  return (
    <div className="history-page">
      <div className="history-heading">
        <div>
          <span className="eyebrow">TRAVEL MANAGEMENT</span>
          <h2>Travel History</h2>
          <p>View, search and manage all your recorded journeys.</p>
        </div>
      </div>

      <section className="history-stats">
        <div className="history-stat-card">
          <div className="history-stat-icon blue">
            <Route size={20} />
          </div>
          <span>Total Trips</span>
          <strong>{filteredRecords.length}</strong>
          <small>Based on current filters</small>
        </div>

        <div className="history-stat-card">
          <div className="history-stat-icon purple">
            <MapPin size={20} />
          </div>
          <span>Total Distance</span>
          <strong>{totalDistance.toLocaleString("en-IN")} KM</strong>
          <small>Distance travelled</small>
        </div>

        <div className="history-stat-card">
          <div className="history-stat-icon orange">
            <IndianRupee size={20} />
          </div>
          <span>Total Expenses</span>
          <strong>₹{totalAmount.toLocaleString("en-IN")}</strong>
          <small>Calculated travel amount</small>
        </div>

        <div className="history-stat-card">
          <div className="history-stat-icon green">
            <IndianRupee size={20} />
          </div>
          <span>Eligible Amount</span>
          <strong>₹{totalEligible.toLocaleString("en-IN")}</strong>
          <small>Within monthly allowance</small>
        </div>
      </section>

      <section className="content-card history-content">
        <div className="history-toolbar">
          <div>
            <h3>All Travel Entries</h3>
            <p>{filteredRecords.length} entries found</p>
          </div>

          <div className="history-filters">
            <div className="history-search">
              <Search size={17} />
              <input
                type="search"
                placeholder="Search journeys..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            <div className="history-month-filter">
              <Filter size={16} />
              <select
                value={selectedMonth}
                onChange={(event) => setSelectedMonth(event.target.value)}
                aria-label="Filter by month"
              >
                <option value="all">All Months</option>
                {months.map((month) => (
                  <option value={month} key={month}>
                    {getMonthName(month)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {filteredRecords.length > 0 ? (
          <>
            <div className="history-table-wrapper">
              <table className="history-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Journey</th>
                    <th>Purpose</th>
                    <th>Distance</th>
                    <th>Total Amount</th>
                    <th>Eligible</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredRecords.map((record) => (
                    <tr key={record.id}>
                      <td>
                        <span className="history-date">
                          {formatDate(record.date)}
                        </span>
                      </td>

                      <td>
                        <div className="journey-cell">
                          <strong>{record.from}</strong>
                          <span>to {record.to}</span>
                        </div>
                      </td>

                      <td>
                        <span className="purpose-badge">{record.purpose}</span>
                      </td>

                      <td className="distance-cell">
                        {record.distance} KM
                      </td>

                      <td className="amount-cell">
                        ₹{Number(record.amount).toLocaleString("en-IN")}
                      </td>

                      <td className="eligible-cell">
                        ₹{Number(record.eligibleAmount).toLocaleString("en-IN")}
                      </td>

                      <td>
                        <div className="history-actions">
                          <button
                            type="button"
                            className="table-action edit"
                            title="Edit entry"
                            aria-label="Edit entry"
                            onClick={() => openEdit(record)}
                          >
                            <Pencil size={15} />
                          </button>

                          <button
                            type="button"
                            className="table-action delete"
                            title="Delete entry"
                            aria-label="Delete entry"
                            onClick={() => setDeleteId(record.id)}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="history-mobile-list">
              {filteredRecords.map((record) => (
                <article className="history-mobile-card" key={record.id}>
                  <div className="mobile-record-top">
                    <span>{formatDate(record.date)}</span>
                    <span className="purpose-badge">{record.purpose}</span>
                  </div>

                  <div className="mobile-journey">
                    <strong>{record.from}</strong>
                    <span>to</span>
                    <strong>{record.to}</strong>
                  </div>

                  <div className="mobile-record-details">
                    <span>{record.distance} KM</span>
                    <span>₹{Number(record.amount).toLocaleString("en-IN")}</span>
                    <strong>
                      Eligible: ₹
                      {Number(record.eligibleAmount).toLocaleString("en-IN")}
                    </strong>
                  </div>

                  <div className="mobile-record-actions">
                    <button
                      type="button"
                      className="table-action edit"
                      onClick={() => openEdit(record)}
                    >
                      <Pencil size={15} /> Edit
                    </button>
                    <button
                      type="button"
                      className="table-action delete"
                      onClick={() => setDeleteId(record.id)}
                    >
                      <Trash2 size={15} /> Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </>
        ) : (
          <div className="history-empty">
            <div className="empty-icon">
              <CalendarDays size={27} />
            </div>
            <h3>{records.length ? "No matching entries" : "No travel entries yet"}</h3>
            <p>
              {records.length
                ? "Try changing your search or month filter."
                : "Your saved travel journeys will appear here."}
            </p>
          </div>
        )}
      </section>

      {editingRecord && (
        <div className="modal-backdrop" onClick={() => setEditingRecord(null)}>
          <div
            className="history-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-travel-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="modal-heading">
              <div>
                <h3 id="edit-travel-title">Edit Travel Entry</h3>
                <p>Update the details of this journey.</p>
              </div>

              <button
                type="button"
                className="modal-close"
                onClick={() => setEditingRecord(null)}
                aria-label="Close"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleEditSubmit}>
              <div className="edit-form-grid">
                <label>
                  Travel Date *
                  <input
                    type="date"
                    value={editForm.date}
                    onChange={(event) =>
                      setEditForm({ ...editForm, date: event.target.value })
                    }
                    required
                  />
                </label>

                <label>
                  Distance (KM) *
                  <input
                    type="number"
                    min="0.1"
                    step="0.1"
                    value={editForm.distance}
                    onChange={(event) =>
                      setEditForm({ ...editForm, distance: event.target.value })
                    }
                    required
                  />
                </label>

                <label>
                  From *
                  <input
                    value={editForm.from}
                    onChange={(event) =>
                      setEditForm({ ...editForm, from: event.target.value })
                    }
                    required
                  />
                </label>

                <label>
                  To *
                  <input
                    value={editForm.to}
                    onChange={(event) =>
                      setEditForm({ ...editForm, to: event.target.value })
                    }
                    required
                  />
                </label>

                <label>
                  Purpose *
                  <select
                    value={editForm.purpose}
                    onChange={(event) =>
                      setEditForm({ ...editForm, purpose: event.target.value })
                    }
                    required
                  >
                    <option value="Customer Visit">Customer Visit</option>
                    <option value="Business Development">Business Development</option>
                    <option value="Document Collection">Document Collection</option>
                    <option value="Document Verification">Document Verification</option>
                    <option value="Collection">Collection</option>
                    <option value="Office Work">Office Work</option>
                    <option value="Other">Other</option>
                  </select>
                </label>

                <label>
                  Travel Mode
                  <select
                    value={editForm.travelMode}
                    onChange={(event) =>
                      setEditForm({ ...editForm, travelMode: event.target.value })
                    }
                  >
                    <option>Two Wheeler</option>
                    <option>Four Wheeler</option>
                    <option>Public Transport</option>
                    <option>Other</option>
                  </select>
                </label>

                <label className="edit-notes-field">
                  Notes
                  <textarea
                    rows={3}
                    value={editForm.notes}
                    onChange={(event) =>
                      setEditForm({ ...editForm, notes: event.target.value })
                    }
                  />
                </label>
              </div>

              {editError && <div className="form-error">{editError}</div>}

              <div className="modal-actions">
                <button
                  type="button"
                  className="reset-button"
                  onClick={() => setEditingRecord(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="primary-button">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteId && (
        <div className="modal-backdrop" onClick={() => setDeleteId(null)}>
          <div
            className="delete-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="delete-modal-icon">
              <Trash2 size={23} />
            </div>
            <h3 id="delete-title">Delete Travel Entry?</h3>
            <p>
              This travel record will be permanently removed from this
              browser's saved entries.
            </p>

            <div className="modal-actions">
              <button
                type="button"
                className="reset-button"
                onClick={() => setDeleteId(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="delete-confirm-button"
                onClick={handleDelete}
              >
                Delete Entry
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
