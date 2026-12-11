import { Link, useLocation } from 'react-router';
import NavItem from '../nav-items/index';
import { cn } from '@/lib/utils';
import { useSidebar } from '@/components/ui/sidebar';
import { MenuItem, ChildItem } from '../sidebaritems';
import { useAgentGuard } from '@/hooks/use-agentguard';

interface NavCollapseProps {
  menu: MenuItem[];
  className?: string;
}

export default function NavCollapse({ menu, className }: NavCollapseProps) {
  const { pathname } = useLocation();
  const { state } = useSidebar();
  const { pendingApprovalsCount, unresolvedThreatsCount } = useAgentGuard();
  const isCollapse = state === 'collapsed';

  const isActiveRoute = (item: ChildItem): boolean => {
    if (item.url && pathname === item.url) return true;
    if (item.items) return item.items.some(isActiveRoute);
    return false;
  };

  const resolveItem = (item: ChildItem): ChildItem => {
    if (item.badgeKey === 'approvals') {
      return {
        ...item,
        badge: pendingApprovalsCount > 0,
        badgeContent: String(pendingApprovalsCount).padStart(2, '0'),
      };
    }
    if (item.badgeKey === 'threats') {
      return {
        ...item,
        badge: unresolvedThreatsCount > 0,
        badgeContent: String(unresolvedThreatsCount),
      };
    }
    return item;
  };

  return (
    <>
      {menu.map((section, index) => (
        <div key={index}>
          <span
            className={cn(
              'text-[11px] uppercase tracking-wider block font-semibold text-muted-foreground/80 mb-2 transition-all duration-200',
              isCollapse
                ? 'text-center group-hover:text-start group-data-[state=expanded]:text-start'
                : ''
            )}
          >
            {isCollapse ? (
              <>
                <span className="group-hover:hidden group-data-[state=expanded]:hidden">•••</span>
                <span className="hidden group-hover:inline group-data-[state=expanded]:inline">
                  {section.heading ?? ''}
                </span>
              </>
            ) : (
              section.heading ?? ''
            )}
          </span>

          {section.items?.map((rawItem: ChildItem, idx) => {
            const item = resolveItem(rawItem);
            const hasChildren = Array.isArray(item.items) && item.items.length > 0;
            const active = isActiveRoute(item);

            if (!hasChildren) {
              return (
                <Link
                  key={item.id ?? idx}
                  to={item.url || '#'}
                  prefetch="none"
                  target={item.external ? '_blank' : undefined}
                  className={cn(
                    'flex items-center gap-3 rounded-md transition-all duration-200 ease-in-out',
                    className
                  )}
                >
                  <NavItem item={item} hasChildren={false} isActive={active} />
                </Link>
              );
            }

            return (
              <details key={item.id ?? idx} className="group/nav" open={active || item.isActive}>
                <summary className="cursor-pointer rounded-md flex items-center transition-all duration-200 ease-in-out">
                  <NavItem item={item} hasChildren={true} className={className} isActive={active} />
                </summary>
                <div className="pl-3 ml-5 border-l border-border">
                  {item.items?.map((sub: ChildItem, subIdx) => (
                    <Link
                      key={sub.id ?? subIdx}
                      to={sub.url || '#'}
                      prefetch="none"
                      target={sub.external ? '_blank' : undefined}
                      className={cn('block rounded-md transition-all duration-200 ease-in-out', className)}
                    >
                      <NavItem
                        item={resolveItem(sub)}
                        hasChildren={false}
                        className={cn(
                          'px-2! py-1! my-1!',
                          pathname === sub.url && 'bg-primary/10 text-primary'
                        )}
                        isActive={pathname === sub.url}
                      />
                    </Link>
                  ))}
                </div>
              </details>
            );
          })}
        </div>
      ))}
    </>
  );
}
