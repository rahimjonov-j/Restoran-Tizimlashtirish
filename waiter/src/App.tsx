import { RouterProvider } from 'react-router-dom';
import { router } from './router';
import { ConnectivityBar } from '@/components/layout/ConnectivityBar';
import { SnackbarHost } from '@/components/ui/Snackbar';

export default function App() {
  return (
    <div className="app-shell flex flex-col">
      <ConnectivityBar />
      <RouterProvider router={router} />
      <SnackbarHost />
    </div>
  );
}
