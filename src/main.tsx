import { Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import '../src/css/globals.css';
import App from './App.tsx';
import Spinner from './views/spinner/Spinner.tsx';

import { ThemeProvider } from './context/shadcntheme/ThemeContext.tsx';

async function deferRender() {
  try {
    const { worker } = await import('./api/mocks/browser.ts');
    return await worker.start({
      onUnhandledRequest: 'bypass',
    });
  } catch {
    return undefined;
  }
}

deferRender().then(() => {
  createRoot(document.getElementById('root')!).render(
    <ThemeProvider defaultTheme="dark" storageKey="agentguard-ui-theme">
      <Suspense fallback={<Spinner />}>
        <App />
      </Suspense>
    </ThemeProvider>,
  );
});
