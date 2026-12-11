import { useSidebar } from 'src/components/ui/sidebar';
import { Button } from 'src/components/ui/button';
import { PanelLeft, Shield } from 'lucide-react';
import { Separator } from 'src/components/ui/separator';
import { Badge } from 'src/components/ui/badge';

import { cn } from 'src/lib/utils';
import FullLogo from '../../shared/logo/FullLogo';
import Search from './Search';
import Profile from './Profile';
import LightDark from './Light-Dark';
import Notifications from './Notifications';

const Header = () => {
  const { toggleSidebar } = useSidebar();

  return (
    <header className={cn('sticky top-0 z-20 bg-background/95 backdrop-blur-sm border-b border-border')}>
      <nav>
        <div className="mx-auto flex flex-wrap items-center justify-between px-3 py-2 gap-2">
          <div className="flex gap-2 items-center">
            <div className="block lg:hidden">
              <FullLogo />
            </div>

            <Button
              variant="ghost"
              size="icon"
              aria-label="Toggle sidebar"
              className="p-2 hover:bg-primary/10 rounded-full transition cursor-pointer"
              onClick={toggleSidebar}
            >
              <PanelLeft size={20} />
            </Button>

            <Separator
              orientation="vertical"
              className="h-4 mx-1 w-px bg-border self-center max-lg:hidden"
            />

            <div className="sm:block hidden">
              <Search />
            </div>
          </div>

          <div className="flex sm:gap-2 gap-1 items-center">
            <Badge
              variant="outline"
              className="hidden md:inline-flex items-center gap-1.5 rounded-md border-cyan-500/30 bg-cyan-500/10 px-2.5 py-1 text-[11px] font-mono font-medium tracking-wider text-cyan-600 dark:text-cyan-400"
            >
              <span className="size-1.5 rounded-full bg-cyan-400 animate-pulse" />
              DEMO ENVIRONMENT
            </Badge>

            <div className="hidden xl:flex items-center gap-1.5 text-xs text-muted-foreground px-2">
              <Shield className="size-3.5 text-emerald-400" />
              <span>Every Agent. Every Action. Under Control.</span>
            </div>

            <LightDark />

            <Notifications />

            <Profile />
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Header;
