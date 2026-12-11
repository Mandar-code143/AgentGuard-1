import { RouterProvider } from 'react-router';
import router from './routes/Router';
import './css/globals.css';
import { AgentGuardProvider } from './context/agentguard-context/AgentGuardContext';
import { Toaster } from './components/ui/sonner';

function App() {
  return (
    <AgentGuardProvider>
      <RouterProvider router={router} />
      <Toaster position="top-right" richColors closeButton />
    </AgentGuardProvider>
  );
}

export default App;
