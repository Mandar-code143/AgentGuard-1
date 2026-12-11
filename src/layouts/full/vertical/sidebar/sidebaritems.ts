import {
  Activity,
  Bot,
  CheckSquare,
  LayoutDashboard,
  LucideIcon,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Users,
} from 'lucide-react';

export interface ChildItem {
  id?: number | string;
  name: string;
  icon?: LucideIcon;
  items?: ChildItem[];
  item?: unknown;
  url?: string;
  color?: string;
  disabled?: boolean;
  subtitle?: string;
  badge?: boolean;
  badgeType?: string;
  badgeContent?: string;
  badgeKey?: 'approvals' | 'threats';
  isActive?: boolean;
  external?: boolean;
  isPro?: boolean;
}

export interface MenuItem {
  heading?: string;
  name?: string;
  icon?: LucideIcon;
  id?: number;
  to?: string;
  item?: MenuItem[];
  items?: ChildItem[];
  url?: string;
  disabled?: boolean;
  subtitle?: string;
  badgeType?: string;
  badge?: boolean;
  badgeContent?: string;
  isActive?: boolean;
  isPro?: boolean;
}

const SidebarContent: MenuItem[] = [
  {
    heading: 'Command & Control',
    items: [
      {
        id: 'nav-overview',
        name: 'Overview',
        icon: LayoutDashboard,
        url: '/',
      },
      {
        id: 'nav-agents',
        name: 'AI Agents',
        icon: Bot,
        url: '/agents',
      },
      {
        id: 'nav-policies',
        name: 'Access Policies',
        icon: ShieldCheck,
        url: '/policies',
      },
      {
        id: 'nav-approvals',
        name: 'Approval Center',
        icon: CheckSquare,
        url: '/approvals',
        badge: true,
        badgeType: 'filled',
        badgeKey: 'approvals',
      },
    ],
  },
  {
    heading: 'Telemetry & Defense',
    items: [
      {
        id: 'nav-activity',
        name: 'Activity Monitoring',
        icon: Activity,
        url: '/activity',
      },
      {
        id: 'nav-threats',
        name: 'Risk & Threat Detection',
        icon: ShieldAlert,
        url: '/threats',
        badge: true,
        badgeType: 'outline',
        badgeKey: 'threats',
      },
    ],
  },
  {
    heading: 'Governance & System',
    items: [
      {
        id: 'nav-users-roles',
        name: 'Users & Roles',
        icon: Users,
        url: '/users-roles',
      },
      {
        id: 'nav-settings',
        name: 'Settings',
        icon: Settings,
        url: '/settings',
      },
    ],
  },
];

export default SidebarContent;
