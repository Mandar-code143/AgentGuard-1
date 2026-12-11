import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetFooter,
  SheetClose,
} from 'src/components/ui/sheet';
import { Avatar, AvatarFallback } from 'src/components/ui/avatar';
import { Button } from 'src/components/ui/button';
import { Badge } from 'src/components/ui/badge';
import { cn } from 'src/lib/utils';
import {
  Activity,
  CheckSquare,
  RotateCcw,
  Settings,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { Link } from 'react-router';
import { useAgentGuard } from '@/hooks/use-agentguard';

export default function ProfileSheet() {
  const { pendingApprovalsCount, resetDemoData, securityScore } = useAgentGuard();

  const links = [
    { icon: CheckSquare, title: 'Approval Center', href: '/approvals', badge: pendingApprovalsCount },
    { icon: Activity, title: 'Activity Monitoring', href: '/activity' },
    { icon: Users, title: 'Users & Roles', href: '/users-roles' },
    { icon: Settings, title: 'Governance Settings', href: '/settings' },
  ];

  return (
    <Sheet>
      <SheetTrigger className="cursor-pointer hover:bg-primary/10 flex items-center gap-2 rounded-full px-2 py-1 transition-colors">
        <Avatar className="h-8 w-8 border border-cyan-500/40">
          <AvatarFallback className="bg-cyan-500/15 text-cyan-400 text-xs font-semibold">
            SA
          </AvatarFallback>
        </Avatar>
        <div className="hidden xl:flex flex-col items-start text-left leading-tight">
          <span className="text-xs font-semibold text-foreground">Security Administrator</span>
          <span className="text-[10px] text-muted-foreground">AGENTGUARD Operations</span>
        </div>
      </SheetTrigger>

      <SheetContent
        showCloseButton={false}
        side="right"
        className="border-s border-border w-full sm:max-w-80 max-w-72"
      >
        <SheetClose className="absolute top-4 end-4 p-2 hover:bg-primary/10 hover:text-primary rounded-full cursor-pointer">
          <X className="size-4" />
        </SheetClose>

        <div className="p-6 pt-10">
          <div className="flex flex-col gap-3 justify-center items-center text-center">
            <Avatar className="h-16 w-16 border-2 border-cyan-500/40">
              <AvatarFallback className="bg-cyan-500/15 text-cyan-400 text-lg font-bold">
                SA
              </AvatarFallback>
            </Avatar>
            <div>
              <h6 className="text-base font-semibold">Security Administrator</h6>
              <p className="text-xs text-muted-foreground">AGENTGUARD Operations</p>
              <p className="text-[11px] font-mono text-cyan-400 mt-1">secadmin@agentguard.io</p>
            </div>
            <Badge
              variant="outline"
              className="border-emerald-500/30 bg-emerald-500/10 text-emerald-400 text-[11px]"
            >
              <ShieldCheck className="size-3 mr-1" />
              Posture Score: {securityScore}/100
            </Badge>
          </div>
        </div>

        <div className="border-t border-border">
          <ul className="flex flex-col gap-1.5 p-4">
            {links.map((item) => (
              <li key={item.title}>
                <SheetClose
                  render={
                    <Link
                      to={item.href}
                      className={cn(
                        'flex items-center gap-3 py-2 px-3 rounded-md hover:bg-primary/10 text-muted-foreground hover:text-foreground transition-colors'
                      )}
                    />
                  }
                >
                  <item.icon className="size-4 shrink-0" />
                  <span className="text-xs font-medium flex-1">{item.title}</span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="h-5 min-w-5 px-1.5 text-[11px] font-mono flex justify-center items-center text-amber-400 rounded bg-amber-500/15 border border-amber-500/30">
                      {item.badge}
                    </span>
                  )}
                </SheetClose>
              </li>
            ))}
          </ul>
        </div>

        <SheetFooter className="mt-auto p-4 border-t border-border">
          <div className="w-full flex flex-col gap-2">
            <div className="rounded-md border border-border bg-muted/30 p-3 text-left">
              <p className="text-xs font-medium text-foreground">Demo Environment Active</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                All actions persist in localStorage. Reset anytime to restore baseline seed data.
              </p>
            </div>
            <Button variant="outline" className="w-full gap-2" onClick={resetDemoData}>
              <RotateCcw className="size-3.5" />
              Reset Demo Data
            </Button>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
