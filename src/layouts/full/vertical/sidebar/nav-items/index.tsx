import { cn } from '@/lib/utils';
import { ChevronRight } from 'lucide-react';
import { ChildItem } from '../sidebaritems';
import { motion, AnimatePresence } from 'motion/react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';

interface NavItemProps {
  item: ChildItem;
  hasChildren: boolean;
  className?: string;
  isActive?: boolean;
}

export default function NavItem({ item, hasChildren, className, isActive }: NavItemProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div
      className={cn(
        'flex items-center gap-2.5 w-full group relative group-data-[state=collapsed]:px-2.5 px-2.5 py-2 my-0.5 transition-all duration-200 rounded-md border border-transparent',
        isActive &&
          'bg-primary/15 text-primary border-primary/30 font-semibold shadow-[inset_2px_0_0_var(--primary)]',
        !isActive && 'text-muted-foreground hover:text-foreground',
        className
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <AnimatePresence>
        {isHovered && !isActive && (
          <motion.div
            layoutId="nav-hover-bg"
            className="absolute inset-0 bg-primary/5 rounded-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ type: 'spring', stiffness: 400, damping: 35 }}
          />
        )}
      </AnimatePresence>

      <span className="relative flex items-center gap-2 w-full rounded-md">
        {item.icon && <item.icon className={cn('h-4 w-4 shrink-0', item.color ?? '')} />}

        <span className="font-medium text-[12.5px] hide-menu truncate">{item.name}</span>

        {item.badge && (
          <span
            className={cn(
              'ms-auto hide-menu text-[10px] font-mono font-semibold rounded px-1.5 py-0.5 leading-none',
              item.badgeType === 'filled'
                ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                : 'bg-red-500/15 text-red-400 border border-red-500/30'
            )}
          >
            {item.badgeContent}
          </span>
        )}

        {item.isPro && (
          <Badge className="ms-auto hide-menu text-[10px]! px-1.5 py-0.5 h-auto! bg-primary! text-background! rounded-md">
            Pro
          </Badge>
        )}

        {hasChildren && (
          <ChevronRight className="ms-auto h-4 w-4 transition-transform duration-200 group-open/nav:rotate-90 hide-menu" />
        )}
      </span>
    </motion.div>
  );
}
