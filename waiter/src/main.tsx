import React from 'react';
import ReactDOM from 'react-dom/client';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { startMockWorker, setAuthTokenGetter } from '@restaurant-system/api-client';
import App from './App';
import { queryClient, queryPersister, shouldPersistQuery } from './lib/query-client';
import { getAuthToken } from './stores/auth.store';
import { initConnectivityListeners } from './stores/connectivity.store';
import { startOutboxProcessor } from './lib/db/outbox';
import './i18n';
import './index.css';

setAuthTokenGetter(getAuthToken);
initConnectivityListeners();

async function bootstrap() {
  await startMockWorker();

  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <PersistQueryClientProvider
        client={queryClient}
        persistOptions={{
          persister: queryPersister,
          maxAge: 24 * 60 * 60 * 1000,
          dehydrateOptions: {
            shouldDehydrateQuery: (query) => shouldPersistQuery(query.queryKey as readonly unknown[]),
          },
        }}
      >
        <App />
      </PersistQueryClientProvider>
    </React.StrictMode>,
  );

  startOutboxProcessor();
}

void bootstrap();

if ('serviceWorker' in navigator) {
  import('virtual:pwa-register').then(({ registerSW }) => {
    registerSW({ immediate: true });
  });
}
