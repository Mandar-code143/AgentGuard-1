import { RotateCcw, SlidersHorizontal } from 'lucide-react';
import { Link } from 'react-router';
import {
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarGroupContent,
  SidebarGroup,
} from '@/components/ui/sidebar';
import { useAgentGuard } from '@/hooks/use-agentguard';

export function NavUser() {
  const { resetDemoData } = useAgentGuard();

  return (
    <SidebarGroup className="mt-auto p-0">
      <SidebarGroupContent>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="sm" className="h-9 cursor-pointer">
              <Link to="/settings" className="w-full">
                <div className="flex items-center gap-2.5 w-full">
                  <SlidersHorizontal className="size-4 shrink-0 text-muted-foreground" />
                  <div className="flex flex-col flex-1 text-left text-xs leading-tight hide-menu whitespace-nowrap">
                    <span className="truncate font-medium">Governance Settings</span>
                  </div>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="sm"
              className="h-9 cursor-pointer text-muted-foreground hover:text-foreground"
              onClick={resetDemoData}
            >
              <div className="flex items-center gap-2.5 w-full">
                <RotateCcw className="size-4 shrink-0" />
                <div className="flex flex-col flex-1 text-left text-xs leading-tight hide-menu whitespace-nowrap">
                  <span className="truncate font-medium">Reset Demo Data</span>
                </div>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
