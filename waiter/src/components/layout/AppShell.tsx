import { Outlet } from 'react-router-dom';
import { BottomTabBar } from './BottomTabBar';

/** Wraps the two bottom-tab screens (Tables, My Orders). Full-screen routes render outside this. */
export function AppShell() {
  return (
    <div className="flex-1 flex flex-col min-h-0">
      <Outlet />
      <BottomTabBar />
    </div>
  );
}
