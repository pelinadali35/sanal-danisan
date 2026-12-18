import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import AppShell from './components/AppShell';
import ChatPage from './pages/ChatPage';
import ClientsPage from './pages/ClientsPage';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import ReportPage from './pages/ReportPage';
import { storageService } from './services/storageService';

export default function App() {
  const [student, setStudent] = useState(() => storageService.getStudent());
  const [reports, setReports] = useState(() => storageService.getReports());

  function handleLogin(studentData) {
    storageService.saveStudent(studentData);
    setStudent(studentData);
  }

  function handleLogout() {
    storageService.clearStudent();
    setStudent(null);
  }

  function handleSaveReport(newReport) {
    const updated = storageService.saveReport(newReport);
    setReports(updated);
  }

  function handleDeleteReport(reportId) {
    const updated = storageService.deleteReport(reportId);
    setReports(updated);
  }

  const latestReportId = reports[0]?.id || null;

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/giris"
          element={
            student ? (
              <Navigate to="/anasayfa" replace />
            ) : (
              <LoginPage onLogin={handleLogin} />
            )
          }
        />

        <Route
          path="/anasayfa"
          element={
            student ? (
              <AppShell
                student={student}
                onLogout={handleLogout}
                latestReportId={latestReportId}
              >
                <HomePage
                  student={student}
                  reports={reports}
                  onDeleteReport={handleDeleteReport}
                />
              </AppShell>
            ) : (
              <Navigate to="/giris" replace />
            )
          }
        />

        <Route
          path="/danisanlar"
          element={
            student ? (
              <AppShell
                student={student}
                onLogout={handleLogout}
                latestReportId={latestReportId}
              >
                <ClientsPage student={student} />
              </AppShell>
            ) : (
              <Navigate to="/giris" replace />
            )
          }
        />

        <Route
          path="/sohbet/:clientId"
          element={
            student ? (
              <AppShell
                student={student}
                onLogout={handleLogout}
                latestReportId={latestReportId}
              >
                <ChatPage student={student} onSaveReport={handleSaveReport} />
              </AppShell>
            ) : (
              <Navigate to="/giris" replace />
            )
          }
        />

        <Route
          path="/rapor/:reportId?"
          element={
            student ? (
              <AppShell
                student={student}
                onLogout={handleLogout}
                latestReportId={latestReportId}
              >
                <ReportPage student={student} reports={reports} />
              </AppShell>
            ) : (
              <Navigate to="/giris" replace />
            )
          }
        />

        <Route
          path="*"
          element={<Navigate to={student ? '/anasayfa' : '/giris'} replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}
