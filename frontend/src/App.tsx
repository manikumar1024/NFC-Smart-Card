import { useState } from 'react';
import { Layout } from './components/Layout';
import { DashboardPage } from './pages/Dashboard';
import { StudentsPage } from './pages/Students';
import { CardsPage } from './pages/Cards';
import { AttendancePage } from './pages/Attendance';
import { ReadersPage } from './pages/Readers';
import { SettingsPage } from './pages/Settings';

export function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardPage />;
      case 'students':
        return <StudentsPage />;
      case 'cards':
        return <CardsPage />;
      case 'attendance':
        return <AttendancePage />;
      case 'readers':
        return <ReadersPage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <DashboardPage />;
    }
  };

  return <Layout activeTab={activeTab} setActiveTab={setActiveTab}>{renderContent()}</Layout>;
}

export default App;
