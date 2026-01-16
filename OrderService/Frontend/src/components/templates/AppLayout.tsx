import { useState } from 'react';
import { Sidebar } from '../organisms/Sidebar';
import { Outlet } from 'react-router-dom';
import { useAppSelector } from '../../store/hook';

export function AppLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const { user } = useAppSelector((state) => state.auth);

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed((v) => !v)}
        firstName={user.firstName}
        lastName={user.lastName}
      />

      <main className="flex-1 p-6">
        <Outlet />
      </main>
    </div>
  );
}
