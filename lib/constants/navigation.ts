import { FiCalendar, FiBarChart2, FiSettings } from 'react-icons/fi';

export const PAGE_META: Record<string, { title: string; subtitle: string }> = {
    '/': {
        title: 'Weekly Schedule',
        subtitle: 'Track your daily activities and maintain your streak.',
    },
    '/analytics': {
        title: 'Analytics',
        subtitle: 'Review your activity patterns and progress over time.',
    },
    '/settings': {
        title: 'Settings',
        subtitle: 'Configure your preferences and account settings.',
    },
};

export const NAV_LINKS = [
    { href: '/', label: 'Schedule', icon: FiCalendar },
    { href: '/analytics', label: 'Analytics', icon: FiBarChart2, authRequired: true },
    { href: '/settings', label: 'Settings', icon: FiSettings },
];
