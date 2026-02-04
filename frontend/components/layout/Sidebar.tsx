/**
 * Admin Dashboard Sidebar Navigation Component
 * Fixed left sidebar with navigation menu
 */
"use client"

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  BarChart3,
  Users,
  Package,
  Map,
  Scale,
  Settings,
  X,
  BookOpen,
  HelpCircle,
} from 'lucide-react';
import { cn } from '@/utils/helpers';
import { Button } from '@/components/ui/Button';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const menuItems = [
  {
    label: 'Dashboard',
    icon: LayoutDashboard,
    href: '/admin',
    description: 'Overview & metrics',
  },
  {
    label: 'Analytics',
    icon: BarChart3,
    href: '/analytics',
    description: 'Performance insights',
  },
  {
    label: 'Drivers',
    icon: Users,
    href: '/driver/driver-1',
    description: 'Driver management',
  },
  {
    label: 'Jobs',
    icon: Package,
    href: '/assignments/calculate',
    description: 'Job assignments',
  },
  {
    label: 'Routes',
    icon: Map,
    href: '/monitoring',
    description: 'Route tracking',
  },
  {
    label: 'Fairness',
    icon: Scale,
    href: '/team',
    description: 'Fairness audit',
  },
  {
    label: 'Settings',
    icon: Settings,
    href: '/admin/settings',
    description: 'System settings',
  },
];

const bottomMenuItems = [
  {
    label: 'Documentation',
    icon: BookOpen,
    href: '/docs',
  },
  {
    label: 'Help',
    icon: HelpCircle,
    href: '/help',
  },
];

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();

  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed left-0 top-16 z-50 h-[calc(100vh-4rem)] w-60 transform border-r border-gray-200 bg-gray-50 transition-transform duration-300 ease-in-out dark:border-gray-800 dark:bg-gray-900 lg:sticky lg:translate-x-0",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Close button for mobile */}
        <div className="flex items-center justify-between p-4 lg:hidden border-b border-gray-200 dark:border-gray-800">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Navigation</h2>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Main Navigation */}
        <nav className="flex flex-col h-full p-4">
          <div className="space-y-1 flex-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  className={cn(
                    "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all",
                    isActive
                      ? "bg-blue-50 text-blue-600 border-l-4 border-blue-600 pl-2 dark:bg-blue-950 dark:text-blue-400"
                      : "text-gray-700 hover:bg-gray-100 border-l-4 border-transparent dark:text-gray-300 dark:hover:bg-gray-800"
                  )}
                  title={item.description}
                >
                  <Icon className={cn(
                    "h-5 w-5 flex-shrink-0",
                    isActive ? "text-blue-600 dark:text-blue-400" : "text-gray-500 group-hover:text-gray-700 dark:text-gray-400"
                  )} />
                  <div className="flex flex-col flex-1 min-w-0">
                    <span className="truncate">{item.label}</span>
                    {!isActive && (
                      <span className="text-xs text-gray-500 dark:text-gray-400 truncate opacity-0 group-hover:opacity-100 transition-opacity">
                        {item.description}
                      </span>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Bottom Links */}
          <div className="space-y-1 border-t border-gray-200 dark:border-gray-800 pt-4 mt-4">
            {bottomMenuItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-white transition-all"
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      </aside>
    </>
  );
}
