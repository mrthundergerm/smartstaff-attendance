
import React, { useState } from "react";
import { createRoot } from "react-dom/client";

function App() {
  const [role, setRole] = useState("owner");
  const [page, setPage] = useState("dashboard");

  const styles = `
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: Arial, sans-serif;
      background: #f3f5f9;
      color: #172033;
    }
    header {
      background: #111827;
      color: white;
      padding: 20px;
    }
    header h2 { margin: 0; }
    .container { padding: 20px; max-width: 950px; margin: auto; }
    .tabs { display: flex; gap: 10px; margin-bottom: 20px; }
    button {
      padding: 12px 16px;
      border: 0;
      border-radius: 9px;
      background: #e5e7eb;
      font-weight: bold;
      cursor: pointer;
    }
    button.active, .primary {
      background: #2563eb;
      color: white;
    }
    .cards {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 12px;
    }
    .card {
      background: white;
      padding: 20px;
      border-radius: 14px;
      box-shadow: 0 2px 8px #0000000c;
      margin-bottom: 14px;
    }
    .number { font-size: 27px; font-weight: bold; margin-top: 12px; }
    .muted { color: #6b7280; font-size: 13px; }
    .action { width: 100%; margin-top: 12px; }
    input {
      width: 100%; padding: 13px; border: 1px solid #ddd;
      border-radius: 8px; margin: 8px 0 15px;
    }
    @media(max-width: 480px) {
      .container { padding: 14px; }
    }
  `;

  return (
    <>
      <style>{styles}</style>
      <header>
        <h2>SmartStaff</h2>
        <p>Attendance & Payroll Management</p>
      </header>

      <main className="container">
        <div className="tabs">
          <button
            className={role === "owner" ? "active" : ""}
            onClick={() => { setRole("owner"); setPage("dashboard"); }}
          >
            Owner
          </button>
          <button
            className={role === "employee" ? "active" : ""}
            onClick={() => { setRole("employee"); setPage("dashboard"); }}
          >
            Employee
          </button>
        </div>

        {role === "owner" ? (
          <>
            <h2>Owner Dashboard</h2>
            <p className="muted">Welcome to SmartStaff</p>

            <div className="cards">
              <div className="card">
                <div className="muted">Total Employees</div>
                <div className="number">0</div>
              </div>
              <div className="card">
                <div className="muted">Present Today</div>
                <div className="number">0</div>
              </div>
              <div className="card">
                <div className="muted">Working Hours</div>
                <div className="number">0</div>
              </div>
              <div className="card">
                <div className="muted">Monthly Payroll</div>
                <div className="number">₹0</div>
              </div>
            </div>

            <div className="card">
              <h3>Management</h3>
              <button className="action"
                onClick={() => setPage("employees")}>
                Manage Employees
              </button>
              <button className="action"
                onClick={() => setPage("attendance")}>
                Attendance Records
              </button>
              <button className="action"
                onClick={() => setPage("salary")}>
                Salary Management
              </button>
            </div>
          </>
        ) : (
          <>
            <h2>Employee Dashboard</h2>
            <p className="muted">Your attendance portal</p>
            <div className="card">
              <h3>Today's Attendance</h3>
              <div className="number">00:00:00</div>
              <p className="muted">No working time recorded</p>
              <button className="primary action"
                onClick={() => setPage("punch")}>
                Open Attendance
              </button>
            </div>
            <div className="card">
              <h3>My Attendance</h3>
              <p>View your attendance and salary details.</p>
            </div>
          </>
        )}

        {page !== "dashboard" && (
          <div className="card">
            <button onClick={() => setPage("dashboard")}>← Back</button>
            <h2>
              {page === "employees" ? "Manage Employees" :
               page === "attendance" ? "Attendance Records" :
               page === "salary" ? "Salary Management" :
               "Employee Punch"}
            </h2>
            {page === "employees" && (
              <p>Add and manage employee accounts in the next development stage.</p>
            )}
            {page === "attendance" && (
              <p>Attendance history will appear here after database integration.</p>
            )}
            {page === "salary" && (
              <p>Hourly, daily, weekly and monthly salary calculations will be connected next.</p>
            )}
            {page === "punch" && (
              <p>GPS, live photo and biometric verification will be connected next. No attendance is recorded by this preview.</p>
            )}
          </div>
        )}

        <p className="muted">
          SmartStaff v1.0 | Attendance system preview
        </p>
      </main>
    </>
  );
}

createRoot(document.getElementById("root")).render(<App />);
