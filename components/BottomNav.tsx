"use client";
import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FiCalendar, FiBarChart2, FiSettings } from 'react-icons/fi';
import { useAuth } from '@/contexts/AuthContext';

const NAV_LINKS = [
    { href: '/', label: 'Schedule', icon: FiCalendar },
    { href: '/analytics', label: 'Analytics', icon: FiBarChart2, authRequired: true },
    { href: '/settings', label: 'Settings', icon: FiSettings },
];

export default function BottomNav() {
    const pathname = usePathname();
    const { user } = useAuth();

    return (
        <div className="md:hidden fixed bottom-0 left-0 w-full bg-[#1c1c1c]/80 backdrop-blur-md border-t border-[#2f2f2f] z-[60] flex justify-around items-center h-16 pb-safe px-4">
            {NAV_LINKS.map(({ href, label, icon: Icon, authRequired }) => {
                if (authRequired && !user) return null;
                const isActive = pathname === href;
                return (
                    <Link
                        key={href}
                        href={href}
                        className={`flex flex-col items-center justify-center w-full h-full transition-all duration-200 ${isActive ? 'text-[#e6e6e6] scale-110' : 'text-[#888] hover:text-[#bbb]'
                            }`}
                    >
                        <div className={`p-1 rounded-lg ${isActive ? 'bg-[#2f2f2f]' : ''}`}>
                            <Icon size={20} />
                        </div>
                        <span className={`text-[9px] font-semibold mt-1 ${isActive ? 'opacity-100' : 'opacity-70'}`}>
                            {label}
                        </span>
                    </Link>
                );
            })}
        </div>
    );
}
