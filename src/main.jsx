
import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { supabase } from './supabase';

function App() {
  const [role, setRole] = useState('owner');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [user, setUser] = useState(null);
  const [page, setPage] = useState('home');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const [employees, setEmployees] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [salaries, setSalaries] = useState([]);

  const [form, setForm] = useState({
    employee_code: '',
    full_name: '',
    phone: '',
    hourly_rate: '',
    daily_rate: '',
    weekly_rate: '',
    monthly_salary: ''
  });

  const [editingId, setEditingId] = useState(null);

  const styles = {
    app: {
      minHeight: '100vh',
      background: '#f3f6fb',
      fontFamily: 'Arial, sans-serif',
      padding: 16,
      color: '#172033'
    },
    card: {
      background: 'white',
      padding: 18,
      borderRadius: 12,
      marginBottom: 15,
      boxShadow: '0 2px 9px #00000012'
    },
    button: {
      padding: '11px 15px',
      border: 0,
      borderRadius: 8,
      background: '#2563eb',
      color: 'white',
      cursor: 'pointer',
      margin: 4
    },
    input: {
      width: '100%',
      padding: 12,
      margin: '7px 0 13px',
      border: '1px solid #cbd5e1',
      borderRadius: 7,
      boxSizing: 'border-box'
    },
    heading: {
      color: '#173b72'
    }
  };

  const field = (name, value, type = 'text') => (
    <label style={{ display: 'block' }}>
      {name}
      <input
        style={styles.input}
        type={type}
        value={value}
        onChange={e =>
          setForm({ ...form, [name]: e.target.value })
        }
      />
    </label>
  );

  async function login(e) {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const { data, error } =
        await supabase.auth.signInWithPassword({
          email,
          password
        });

      if (error) throw error;

      const { data: profile, error: profileError } =
        await supabase
          .from('profiles')
          .select('full_name, role')
          .eq('id', data.user.id)
          .single();

      if (profileError || !profile || profile.role !== role) {
        await supabase.auth.signOut();
        throw new Error(
          'Account role not found or does not match this login.'
        );
      }

      setUser({
        ...data.user,
        full_name: profile.full_name,
        role: profile.role
      });

      setPage('home');
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function logout() {
    await supabase.auth.signOut();
    setUser(null);
    setEmail('');
    setPassword('');
    setPage('home');
  }

  async function loadEmployees() {
    const { data, error } = await supabase
      .from('employees')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      setMessage(error.message);
      return;
    }

    setEmployees(data || []);
  }

  async function saveEmployee(e) {
    e.preventDefault();
    setMessage('');

    if (!form.employee_code.trim() || !form.full_name.trim()) {
      setMessage('Employee ID and full name are required.');
      return;
    }

    const values = {
      employee_code: form.employee_code.trim(),
      full_name: form.full_name.trim(),
      phone: form.phone || null,
      hourly_rate: form.hourly_rate || null,
      daily_rate: form.daily_rate || null,
      weekly_rate: form.weekly_rate || null,
      monthly_salary: form.monthly_salary || null
    };

    const result = editingId
      ? await supabase
          .from('employees')
          .update(values)
          .eq('id', editingId)
      : await supabase
          .from('employees')
          .insert([{ ...values, active: true }]);

    if (result.error) {
      setMessage(result.error.message);
      return;
    }

    setMessage(editingId ? 'Employee updated!' : 'Employee added!');
    clearForm();
    await loadEmployees();
  }

  function clearForm() {
    setEditingId(null);
    setForm({
      employee_code: '',
      full_name: '',
      phone: '',
      hourly_rate: '',
      daily_rate: '',
      weekly_rate: '',
      monthly_salary: ''
    });
  }

  function editEmployee(employee) {
    setEditingId(employee.id);
    setForm({
      employee_code: employee.employee_code || '',
      full_name: employee.full_name || '',
      phone: employee.phone || '',
      hourly_rate: employee.hourly_rate ?? '',
      daily_rate: employee.daily_rate ?? '',
      weekly_rate: employee.weekly_rate ?? '',
      monthly_salary: employee.monthly_salary ?? ''
    });
    window.scrollTo(0, 0);
  }

  async function deactivateEmployee(employee) {
    if (!window.confirm(
      'Deactivate ' + employee.full_name + '?'
    )) return;

    const { error } = await supabase
      .from('employees')
      .update({ active: false })
      .eq('id', employee.id);

    if (error) {
      setMessage(error.message);
    } else {
      setMessage('Employee deactivated.');
      await loadEmployees();
    }
  }

  async function loadAttendance() {
    const { data, error } = await supabase
      .from('attendance_events')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(200);

    if (error) {
      setMessage(error.message);
      return;
    }

    setAttendance(data || []);
  }

  async function loadSalaries() {
    const { data, error } = await supabase
      .from('salary_records')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      setMessage(error.message);
      return;
    }

    setSalaries(data || []);
  }

  async function loadEmployeeDashboard() {
    const { data: employee, error } = await supabase
      .from('employees')
      .select('*')
      .eq('auth_user_id', user.id)
      .maybeSingle();

    if (error) {
      setMessage(error.message);
      return;
    }

    if (!employee) {
      setMessage('No employee record is linked to this login.');
      return;
    }

    const { data, error: attendanceError } = await supabase
      .from('attendance_events')
      .select('*')
      .eq('employee_id', employee.id)
      .order('created_at', { ascending: false });

    if (attendanceError) {
      setMessage(attendanceError.message);
      return;
    }

    setAttendance(data || []);
  }

  useEffect(() => {
    if (!user) return;

    if (user.role === 'owner') {
      loadEmployees();
      loadAttendance();
      loadSalaries();
    } else {
      loadEmployeeDashboard();
    }
  }, [user]);

  function formatDate(date) {
    return new Date(date).toLocaleString('en-IN');
  }

  if (!user) {
    return (
      <div style={styles.app}>
        <div style={{
          ...styles.card,
          maxWidth: 420,
          margin: '50px auto'
        }}>
          <h1 style={styles.heading}>SmartStaff</h1>
          <p>Employee Attendance & Salary Management</p>

          <div style={{ display: 'flex', gap: 8 }}>
            <button
              style={styles.button}
              onClick={() => setRole('owner')}
            >
              Owner
            </button>
            <button
              style={{
                ...styles.button,
                background: '#475569'
              }}
              onClick={() => setRole('employee')}
            >
              Employee
            </button>
          </div>

          <h3>{role === 'owner' ? 'Owner Login' : 'Employee Login'}</h3>

          <form onSubmit={login}>
            <label>Email</label>
            <input
              style={styles.input}
              type="email"
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
            />

            <label>Password</label>
            <input
              style={styles.input}
              type="password"
              required
              value={password}
              onChange={e => setPassword(e.target.value)}
            />

            <button
              style={{ ...styles.button, width: '100%' }}
              disabled={loading}
              type="submit"
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>

          {message && <p style={{ color: 'red' }}>{message}</p>}
        </div>
      </div>
    );
  }

  return (
    <div style={styles.app}>
      <header style={styles.card}>
        <h2 style={styles.heading}>SmartStaff</h2>
        <p>Welcome, {user.full_name}</p>
        <p>Account: {user.role}</p>
        <button style={styles.button} onClick={logout}>
          Logout
        </button>
      </header>

      {user.role === 'owner' ? (
        <>
          <div style={styles.card}>
            <h2>Owner Dashboard</h2>
            <button style={styles.button} onClick={() => setPage('home')}>
              Dashboard
            </button>
            <button style={styles.button} onClick={() => setPage('employees')}>
              Manage Employees
            </button>
            <button style={styles.button} onClick={() => setPage('attendance')}>
              Attendance Records
            </button>
            <button style={styles.button} onClick={() => setPage('salary')}>
              Salary Management
            </button>
          </div>

          {page === 'home' && (
            <div style={styles.card}>
              <h2>Owner Overview</h2>
              <p>Total employees: {employees.filter(e => e.active !== false).length}</p>
              <p>Attendance events: {attendance.length}</p>
              <p>Salary records: {salaries.length}</p>
            </div>
          )}

          {page === 'employees' && (
            <>
              <div style={styles.card}>
                <h2>{editingId ? 'Edit Employee' : 'Add Employee'}</h2>
                <form onSubmit={saveEmployee}>
                  {field('employee_code', form.employee_code)}
                  {field('full_name', form.full_name)}
                  {field('phone', form.phone, 'tel')}
                  {field('hourly_rate', form.hourly_rate, 'number')}
                  {field('daily_rate', form.daily_rate, 'number')}
                  {field('weekly_rate', form.weekly_rate, 'number')}
                  {field('monthly_salary', form.monthly_salary, 'number')}

                  <button style={styles.button} type="submit">
                    {editingId ? 'Update Employee' : 'Save Employee'}
                  </button>

                  {editingId && (
                    <button
                      style={{ ...styles.button, background: '#64748b' }}
                      type="button"
                      onClick={clearForm}
                    >
                      Cancel
                    </button>
                  )}
                </form>
              </div>

              <div style={styles.card}>
                <h2>Employee List</h2>
                {employees.length === 0 && <p>No employees added yet.</p>}

                {employees.map(employee => (
                  <div key={employee.id} style={{
                    borderBottom: '1px solid #ddd',
                    padding: 12
                  }}>
                    <h3>{employee.full_name}</h3>
                    <p>Employee ID: {employee.employee_code}</p>
                    <p>Phone: {employee.phone || 'Not entered'}</p>
                    <p>Status: {employee.active === false ? 'Inactive' : 'Active'}</p>
                    <p>Monthly salary: ₹{employee.monthly_salary || 0}</p>

                    <button
                      style={styles.button}
                      onClick={() => editEmployee(employee)}
                    >
                      Edit
                    </button>

                    {employee.active !== false && (
                      <button
                        style={{ ...styles.button, background: '#dc2626' }}
                        onClick={() => deactivateEmployee(employee)}
                      >
                        Deactivate
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}

          {page === 'attendance' && (
            <div style={styles.card}>
              <h2>Attendance Records</h2>
              <button style={styles.button} onClick={loadAttendance}>
                Refresh
              </button>

              {attendance.map(item => (
                <div key={item.id} style={{
                  padding: 10,
                  borderBottom: '1px solid #ddd'
                }}>
                  <p>Employee record: {item.employee_id}</p>
                  <p>Event: {item.event_type}</p>
                  <p>Date: {formatDate(item.created_at)}</p>
                </div>
              ))}
              {attendance.length === 0 && <p>No attendance records found.</p>}
            </div>
          )}

          {page === 'salary' && (
            <div style={styles.card}>
              <h2>Salary Management</h2>
              <button style={styles.button} onClick={loadSalaries}>
                Refresh
              </button>
              {salaries.map(item => (
                <div key={item.id} style={{
                  padding: 10,
                  borderBottom: '1px solid #ddd'
                }}>
                  <p>Employee record: {item.employee_id}</p>
                  <p>Gross: ₹{item.gross_amount}</p>
                  <p>Deductions: ₹{item.deductions}</p>
                  <p>Net salary: ₹{item.net_amount}</p>
                </div>
              ))}
              {salaries.length === 0 && <p>No salary records found.</p>}
              <p>Salary calculation and payment entry will be added after the attendance workflow is verified.</p>
            </div>
          )}
        </>
      ) : (
        <div style={styles.card}>
          <h2>Employee Dashboard</h2>
          <h3>My Attendance</h3>
          <button style={styles.button} onClick={loadEmployeeDashboard}>
            Refresh Attendance
          </button>

          {attendance.map(item => (
            <div key={item.id} style={{
              padding: 10,
              borderBottom: '1px solid #ddd'
            }}>
              <p>Event: {item.event_type}</p>
              <p>Date: {formatDate(item.created_at)}</p>
            </div>
          ))}

          {attendance.length === 0 && <p>No attendance records found.</p>}
        </div>
      )}

      {message && (
        <div style={{
          ...styles.card,
          color: '#b91c1c'
        }}>
          {message}
        </div>
      )}
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
