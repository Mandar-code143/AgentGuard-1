import SimpleBar from 'simplebar-react';
import 'simplebar-react/dist/simplebar.min.css';
import { Bell, CheckSquare, ShieldAlert } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from 'src/components/ui/dropdown-menu';
import { Badge } from 'src/components/ui/badge';
import { Button } from 'src/components/ui/button';
import { cn } from 'src/lib/utils';
import { Link } from 'react-router';
import { useAgentGuard } from '@/hooks/use-agentguard';

const Notifications = ({ className }: { className?: string }) => {
  const { state, pendingApprovalsCount, unresolvedThreatsCount } = useAgentGuard();
  const totalUnread = pendingApprovalsCount + unresolvedThreatsCount;

  const pendingItems = state.approvals
    .filter((a) => a.status === 'pending')
    .slice(0, 3)
    .map((a) => ({
      id: a.id,
      title: `Approval Needed: ${a.agentName}`,
      subtitle: a.requestedAction,
      time: a.timestamp,
      href: '/approvals',
      type: 'approval' as const,
    }));

  const threatItems = state.threats
    .filter((t) => t.status !== 'Resolved')
    .slice(0, 3)
    .map((t) => ({
      id: t.id,
      title: `${t.severity} Threat: ${t.affectedAgentName}`,
      subtitle: t.title,
      time: t.timeDetected,
      href: '/threats',
      type: 'threat' as const,
    }));

  const feed = [...threatItems, ...pendingItems].slice(0, 5);

  return (
    <div className={cn('', className)}>
      <DropdownMenu>
        <DropdownMenuTrigger>
          <div className="relative cursor-pointer" aria-label="Security notifications">
            {totalUnread > 0 && (
              <>
                <span className="h-2.5 w-2.5 bg-red-500 rounded-full absolute top-1.5 end-1.5 z-1 animate-ping" />
                <span className="h-2.5 w-2.5 bg-red-500 rounded-full absolute top-1.5 end-1.5 z-1" />
              </>
            )}
            <div className="flex justify-center items-center hover:bg-primary/10 w-9 h-9 rounded-full">
              <Bell className="size-4.5" />
            </div>
          </div>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-screen sm:w-[360px] py-4 px-0">
          <div className="flex items-center px-5 justify-between pb-3 border-b border-border">
            <h3 className="text-sm font-semibold">Security Feed</h3>
            {totalUnread > 0 && (
              <Badge variant="outline" className="border-red-500/30 bg-red-500/10 text-red-400">
                {totalUnread} active
              </Badge>
            )}
          </div>

          <SimpleBar className="max-h-80">
            <div className="flex flex-col divide-y divide-border/60">
              {feed.length === 0 ? (
                <div className="px-5 py-8 text-center text-xs text-muted-foreground">
                  All threat alerts and approvals have been cleared.
                </div>
              ) : (
                feed.map((item) => (
                  <Link
                    key={item.id}
                    to={item.href}
                    className="px-5 py-3 flex items-start gap-3 hover:bg-primary/5 transition-colors"
                  >
                    <div
                      className={cn(
                        'h-9 w-9 shrink-0 rounded-md flex justify-center items-center',
                        item.type === 'threat'
                          ? 'bg-red-500/10 text-red-400 border border-red-500/20'
                          : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                      )}
                    >
                      {item.type === 'threat' ? (
                        <ShieldAlert className="size-4" />
                      ) : (
                        <CheckSquare className="size-4" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h5 className="text-xs font-semibold truncate text-foreground">
                          {item.title}
                        </h5>
                        <span className="text-[11px] text-muted-foreground shrink-0">
                          {item.time}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
                        {item.subtitle}
                      </p>
                    </div>
                  </Link>
                ))
              )}
            </div>
          </SimpleBar>

          <div className="pt-3 px-5 border-t border-border flex gap-2">
            <Button
              variant="outline"
              size="sm"
              className="flex-1"
              render={<Link to="/approvals" />}
            >
              Approval Center
            </Button>
            <Button size="sm" className="flex-1" render={<Link to="/threats" />}>
              Threat Console
            </Button>
          </div>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};

export default Notifications;
