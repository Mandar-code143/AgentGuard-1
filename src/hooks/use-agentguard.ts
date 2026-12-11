import { useContext } from 'react';
import { AgentGuardContext } from '@/context/agentguard-context/context';

export function useAgentGuard() {
  const context = useContext(AgentGuardContext);
  if (!context) {
    throw new Error('useAgentGuard must be used within an AgentGuardProvider');
  }
  return context;
}
