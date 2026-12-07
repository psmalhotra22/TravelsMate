
import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Download,
  FileSpreadsheet,
  IndianRupee,
  MapPin,
  ReceiptText,
  Route,
  Wallet,
} from "lucide-react";
import ExcelJS from "exceljs";

import {
  DEFAULT_MONTHLY_LIMIT,
  DEFAULT_RATE_PER_KM,
  TRAVEL_STORAGE_KEY,
  type TravelRecord,
} from "../types/travel";

type AppSettings = {
  employeeName: string;
  employeeId: string;
  location: string;
  rmName: string;
  rmEmployeeId: string;
  rhsName: string;
  rhsEmployeeId: string;
  ratePerKm: number;
  monthlyLimit: number;
};

type CalculatedRecord = TravelRecord & {
  calculatedAmount: number;
  calculatedEligibleAmount: number;
};

const SETTINGS_KEY = "travelmate_app_settings";

const TEMPLATE_PATH =
  "/templates/Conveyance_Claim_Voucher_Template.xlsx";

const FIRST_TRAVEL_ROW = 9;
const ORIGINAL_TRAVEL_ROWS = 12;
const TOTAL_COLUMN_COUNT = 7;

const DEFAULT_SETTINGS: AppSettings = {
  employeeName: "",
  employeeId: "",
  location: "",
  rmName: "",
  rmEmployeeId: "",
  rhsName: "",
  rhsEmployeeId: "",
  ratePerKm: DEFAULT_RATE_PER_KM,
  monthlyLimit: DEFAULT_MONTHLY_LIMIT,
};

function getCurrentMonth() {
  const now = new Date();

  return `${now.getFullYear()}-${String(
    now.getMonth() + 1
  ).padStart(2, "0")}`;
}

function formatMonth(month: string) {
  if (!month) return "";

  const [year, monthNumber] = month.split("-");

  return new Date(
    Number(year),
    Number(monthNumber) - 1,
    1
  ).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });
}

function formatDate(date: string) {
  if (!date) return "";

  const parsedDate = new Date(`${date}T00:00:00`);

  if (Number.isNaN(parsedDate.getTime())) {
    return date;
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function readTravelRecords(): TravelRecord[] {
  try {
    const stored = localStorage.getItem(TRAVEL_STORAGE_KEY);

    if (!stored) return [];

    const parsed = JSON.parse(stored);

    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error("Unable to read travel records:", error);
    return [];
  }
}

function readSettings(): AppSettings {
  try {
    const stored = localStorage.getItem(SETTINGS_KEY);

    if (stored) {
      const parsed = JSON.parse(stored);

      return {
        ...DEFAULT_SETTINGS,
        ...parsed,
        ratePerKm:
          Number(parsed.ratePerKm) || DEFAULT_RATE_PER_KM,
        monthlyLimit:
          Number(parsed.monthlyLimit) || DEFAULT_MONTHLY_LIMIT,
      };
    }

    return {
      ...DEFAULT_SETTINGS,
      ratePerKm:
        Number(localStorage.getItem("travelmate_rate_per_km")) ||
        DEFAULT_RATE_PER_KM,
      monthlyLimit:
        Number(localStorage.getItem("travelmate_monthly_limit")) ||
        DEFAULT_MONTHLY_LIMIT,
    };
  } catch (error) {
    console.error("Unable to read settings:", error);
    return DEFAULT_SETTINGS;
  }
}

function copyRowFormatting(
  worksheet: ExcelJS.Worksheet,
  sourceRowNumber: number,
  targetRowNumber: number
) {
  const sourceRow = worksheet.getRow(sourceRowNumber);
  const targetRow = worksheet.getRow(targetRowNumber);

  targetRow.height = sourceRow.height;

  for (let column = 1; column <= TOTAL_COLUMN_COUNT; column++) {
    const sourceCell = sourceRow.getCell(column);
    const targetCell = targetRow.getCell(column);

    targetCell.style = structuredClone(sourceCell.style);
    targetCell.numFmt = sourceCell.numFmt;
  }
}

export default function MonthlyRecords() {
  const [records, setRecords] = useState<TravelRecord[]>([]);
  const [settings, setSettings] =
    useState<AppSettings>(DEFAULT_SETTINGS);

  const [selectedMonth, setSelectedMonth] = useState("");
  const [isExporting, setIsExporting] = useState(false);
  const [exportError, setExportError] = useState("");

  useEffect(() => {
    const loadData = () => {
      setRecords(readTravelRecords());
      setSettings(readSettings());
    };

    loadData();

    if (!selectedMonth) {
      setSelectedMonth(getCurrentMonth());
    }

    window.addEventListener("storage", loadData);
    window.addEventListener("travelmate-records-updated", loadData);
    window.addEventListener("travelmate-settings-updated", loadData);

    return () => {
      window.removeEventListener("storage", loadData);
      window.removeEventListener(
        "travelmate-records-updated",
        loadData
      );
      window.removeEventListener("travelmate-settings-updated", loadData);
    };
  }, [selectedMonth]);

  const monthlyRecords = useMemo(() => {
    return records
      .filter((record) => record.date?.startsWith(selectedMonth))
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [records, selectedMonth]);

  const calculatedRows = useMemo<CalculatedRecord[]>(() => {
    let remainingLimit = Math.max(0, settings.monthlyLimit);

    return monthlyRecords.map((record) => {
      const calculatedAmount =
        Math.max(0, Number(record.distance) || 0) *
        Math.max(0, settings.ratePerKm);

      const calculatedEligibleAmount = Math.min(
        calculatedAmount,
        remainingLimit
      );

      remainingLimit -= calculatedEligibleAmount;

      return {
        ...record,
        calculatedAmount,
        calculatedEligibleAmount,
      };
    });
  }, [monthlyRecords, settings.ratePerKm, settings.monthlyLimit]);

  const totalDistance = calculatedRows.reduce(
    (total, record) => total + (Number(record.distance) || 0),
    0
  );

  const totalAmount = calculatedRows.reduce(
    (total, record) => total + record.calculatedAmount,
    0
  );

  const eligibleAmount = calculatedRows.reduce(
    (total, record) =>
      total + record.calculatedEligibleAmount,
    0
  );

  const remainingAllowance = Math.max(
    0,
    settings.monthlyLimit - eligibleAmount
  );

  const handleExport = async () => {
    console.log("Excel export started");

    if (isExporting) return;

    if (!selectedMonth) {
      alert("Please select a claim month.");
      return;
    }

    if (calculatedRows.length === 0) {
      alert(
        "No travel entries found for the selected month. Please add at least one travel entry."
      );
      return;
    }

    setIsExporting(true);
    setExportError("");

    try {
      // STEP 1: Load the original Excel template
      console.log("Loading Excel template:", TEMPLATE_PATH);

      const response = await fetch(TEMPLATE_PATH);

      if (!response.ok) {
        throw new Error(
          `Template loading failed. HTTP status: ${response.status}. Check the file inside public/templates.`
        );
      }

      const templateBuffer = await response.arrayBuffer();

      if (templateBuffer.byteLength === 0) {
        throw new Error("The Excel template file is empty.");
      }

      console.log("Template loaded successfully");

      // STEP 2: Load workbook
      const workbook = new ExcelJS.Workbook();

      await workbook.xlsx.load(templateBuffer);

      const worksheet = workbook.getWorksheet("Claim Voucher");

      if (!worksheet) {
        throw new Error(
          'Worksheet "Claim Voucher" not found. Check the sheet name in your template.'
        );
      }

      console.log("Workbook loaded successfully");

      // STEP 3: Employee details
      worksheet.getCell("B4").value = settings.location || "";
      worksheet.getCell("E4").value = settings.employeeName || "";
      worksheet.getCell("B5").value = settings.employeeId || "";
      worksheet.getCell("E5").value = formatMonth(selectedMonth);

      // STEP 4: Calculate required travel rows
      // Minimum one entry row.
      const requiredRows = Math.max(1, calculatedRows.length);

      const originalTotalRow =
        FIRST_TRAVEL_ROW + ORIGINAL_TRAVEL_ROWS;

      if (requiredRows < ORIGINAL_TRAVEL_ROWS) {
        const rowsToRemove =
          ORIGINAL_TRAVEL_ROWS - requiredRows;

        worksheet.spliceRows(
          FIRST_TRAVEL_ROW + requiredRows,
          rowsToRemove
        );
      } else if (requiredRows > ORIGINAL_TRAVEL_ROWS) {
        const extraRows =
          requiredRows - ORIGINAL_TRAVEL_ROWS;

        worksheet.insertRows(
          originalTotalRow,
          Array.from({ length: extraRows }, () => [])
        );

        for (let index = 0; index < extraRows; index++) {
          copyRowFormatting(
            worksheet,
            originalTotalRow - 1,
            originalTotalRow + index
          );
        }
      }

      console.log("Travel rows prepared:", requiredRows);

      // STEP 5: Write travel entries
      calculatedRows.forEach((record, index) => {
        const rowNumber = FIRST_TRAVEL_ROW + index;

        worksheet.getCell(rowNumber, 1).value =
          formatDate(record.date);

        worksheet.getCell(rowNumber, 2).value =
          record.from || "";

        worksheet.getCell(rowNumber, 3).value =
          record.to || "";

        worksheet.getCell(rowNumber, 4).value =
          record.purpose || "";

        worksheet.getCell(rowNumber, 5).value =
          Number(record.distance) || 0;

        worksheet.getCell(rowNumber, 6).value =
          record.travelMode || "";

        worksheet.getCell(rowNumber, 7).value =
          record.calculatedEligibleAmount;

        worksheet.getCell(rowNumber, 5).numFmt = "0.00";
        worksheet.getCell(rowNumber, 7).numFmt = '"₹"#,##0.00';
      });

      // STEP 6: Total row
      const totalRowNumber =
        FIRST_TRAVEL_ROW + requiredRows;

      worksheet.getCell(totalRowNumber, 5).value = {
        formula: `SUM(E${FIRST_TRAVEL_ROW}:E${totalRowNumber - 1})`,
      };

      worksheet.getCell(totalRowNumber, 7).value = {
        formula: `SUM(G${FIRST_TRAVEL_ROW}:G${totalRowNumber - 1})`,
      };

      worksheet.getCell(totalRowNumber, 5).numFmt = "0.00";
      worksheet.getCell(totalRowNumber, 7).numFmt = '"₹"#,##0.00';

      // STEP 7: Approval details
      // Signature areas are intentionally left blank.
      const preparedRow = totalRowNumber + 4;
      const checkedRow = totalRowNumber + 5;
      const approvedRow = totalRowNumber + 6;

      worksheet.getCell(`B${preparedRow}`).value =
        settings.employeeName || "";

      worksheet.getCell(`D${preparedRow}`).value = "CONSULTANT";

      worksheet.getCell(`F${preparedRow}`).value =
        settings.employeeId || "";

      worksheet.getCell(`B${checkedRow}`).value =
        settings.rmName || "";

      worksheet.getCell(`D${checkedRow}`).value = "RM";

      worksheet.getCell(`F${checkedRow}`).value =
        settings.rmEmployeeId || "";

      worksheet.getCell(`B${approvedRow}`).value =
        settings.rhsName || "";

      worksheet.getCell(`D${approvedRow}`).value = "RHS";

      worksheet.getCell(`F${approvedRow}`).value =
        settings.rhsEmployeeId || "";

      // STEP 8: Print settings
      worksheet.pageSetup.orientation = "landscape";
      worksheet.pageSetup.paperSize = 9;
      worksheet.pageSetup.fitToPage = true;
      worksheet.pageSetup.fitToWidth = 1;
      worksheet.pageSetup.fitToHeight = 1;

      worksheet.pageSetup.printArea = `A1:G${approvedRow + 2}`;

      // STEP 9: Generate Excel file
      console.log("Generating Excel workbook");

      const output = await workbook.xlsx.writeBuffer();

      if (!output || output.byteLength === 0) {
        throw new Error("Excel file generation returned an empty file.");
      }

      const blob = new Blob([output as BlobPart], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });

      const url = window.URL.createObjectURL(blob);

      // STEP 10: Trigger browser download
      const link = document.createElement("a");

      link.href = url;
      link.download =
        `Conveyance_Claim_Voucher_${selectedMonth}.xlsx`;

      link.style.display = "none";

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => {
        window.URL.revokeObjectURL(url);
      }, 3000);

      console.log("Excel download triggered successfully");
    } catch (error) {
      console.error("EXCEL EXPORT ERROR:", error);

      const message =
        error instanceof Error
          ? error.message
          : String(error);

      setExportError(message);

      alert(`Excel Export Failed:\n\n${message}`);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="report-page">
      <div className="report-heading">
        <div>
          <span className="report-eyebrow">
            TRAVELMATE REPORTS
          </span>

          <h1>Monthly Records</h1>

          <p>
            Review your monthly travel expenses and download your
            conveyance claim voucher.
          </p>
        </div>

        <button
          type="button"
          className="report-primary-btn"
          onClick={handleExport}
          disabled={isExporting}
        >
          <Download size={18} />

          {isExporting ? "Preparing Excel..." : "Download Excel"}
        </button>
      </div>

      <div className="report-filter-card">
        <div className="report-filter-label">
          <CalendarDays size={18} />
          <span>Claim Month</span>
        </div>

        <input
          type="month"
          value={selectedMonth}
          onChange={(event) =>
            setSelectedMonth(event.target.value)
          }
        />

        <span className="report-filter-month">
          {formatMonth(selectedMonth)}
        </span>
      </div>

      {exportError && (
        <div className="report-error">
          {exportError}
        </div>
      )}

      <div className="report-stats-grid">
        <div className="report-stat-card">
          <div className="report-stat-icon">
            <Route size={20} />
          </div>

          <span>Total Trips</span>
          <strong>{monthlyRecords.length}</strong>
        </div>

        <div className="report-stat-card">
          <div className="report-stat-icon">
            <MapPin size={20} />
          </div>

          <span>Total Distance</span>
          <strong>{totalDistance.toFixed(2)} KM</strong>
        </div>

        <div className="report-stat-card">
          <div className="report-stat-icon">
            <IndianRupee size={20} />
          </div>

          <span>Total Travel Amount</span>
          <strong>₹{totalAmount.toFixed(2)}</strong>
        </div>

        <div className="report-stat-card">
          <div className="report-stat-icon">
            <Wallet size={20} />
          </div>

          <span>Eligible Amount</span>
          <strong>₹{eligibleAmount.toFixed(2)}</strong>
        </div>
      </div>

      <div className="report-details-card">
        <div className="report-section-heading">
          <div>
            <h2>Travel Details</h2>

            <p>
              {monthlyRecords.length} travel{" "}
              {monthlyRecords.length === 1 ? "entry" : "entries"} for{" "}
              {formatMonth(selectedMonth)}
            </p>
          </div>

          <ReceiptText size={22} />
        </div>

        {monthlyRecords.length === 0 ? (
          <div className="report-empty">
            <FileSpreadsheet size={38} />

            <h3>No travel records found</h3>

            <p>
              Add a travel entry for this month to see your
              monthly report.
            </p>
          </div>
        ) : (
          <div className="report-table-wrapper">
            <table className="report-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>From</th>
                  <th>To</th>
                  <th>Purpose</th>
                  <th>Distance</th>
                  <th>Mode</th>
                  <th>Amount</th>
                  <th>Eligible</th>
                </tr>
              </thead>

              <tbody>
                {calculatedRows.map((record) => (
                  <tr key={record.id}>
                    <td>{formatDate(record.date)}</td>
                    <td>{record.from}</td>
                    <td>{record.to}</td>
                    <td>{record.purpose}</td>
                    <td>
                      {Number(record.distance).toFixed(2)} KM
                    </td>
                    <td>{record.travelMode}</td>
                    <td>
                      ₹{record.calculatedAmount.toFixed(2)}
                    </td>
                    <td>
                      ₹{record.calculatedEligibleAmount.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>

              <tfoot>
                <tr>
                  <td colSpan={4}>Total</td>
                  <td>{totalDistance.toFixed(2)} KM</td>
                  <td></td>
                  <td>₹{totalAmount.toFixed(2)}</td>
                  <td>₹{eligibleAmount.toFixed(2)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>

      <div className="report-allowance-card">
        <div>
          <span>Monthly Allowance</span>

          <strong>
            ₹{eligibleAmount.toFixed(2)} / ₹
            {settings.monthlyLimit.toFixed(2)}
          </strong>
        </div>

        <div className="report-allowance-track">
          <div
            className="report-allowance-progress"
            style={{
              width: `${
                settings.monthlyLimit > 0
                  ? Math.min(
                      100,
                      (eligibleAmount / settings.monthlyLimit) * 100
                    )
                  : 0
              }%`,
            }}
          />
        </div>

        <p>
          Remaining allowance: ₹{remainingAllowance.toFixed(2)}
        </p>
      </div>

      <div className="report-export-note">
        <FileSpreadsheet size={19} />

        <p>
          Excel export uses your original Claim Voucher template.
          Employee and approval details are taken from Settings.
          Signature spaces are kept blank for physical approval.
        </p>
      </div>

      <button
        type="button"
        className="report-secondary-btn"
        onClick={handleExport}
        disabled={isExporting}
      >
        <Download size={18} />

        {isExporting
          ? "Preparing Excel..."
          : "Export Claim Voucher"}
      </button>
    </div>
  );
}
