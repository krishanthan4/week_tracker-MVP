'use client';

import React, { useState } from 'react';
import { Menu } from '@headlessui/react';
import { FiLogOut } from 'react-icons/fi';

interface UserMenuProps {
    user: {
        photoURL?: string | null;
        displayName?: string | null;
        email?: string | null;
    };
    onLogout: () => void;
}

export const UserMenu: React.FC<UserMenuProps> = ({ user, onLogout }) => {
    const [imgError, setImgError] = useState(false);
    const displayName = user.displayName || 'User';
    const userInitial = displayName[0]?.toUpperCase() || 'U';

    return (
        <Menu as="div" className="relative">
            <Menu.Button className="flex items-center focus:outline-none focus:ring-2 focus:ring-[#4f4f4f] rounded-full p-0.5 border border-transparent hover:border-[#2f2f2f] transition-all">
                {user.photoURL && !imgError ? (
                    <img
                        src={user.photoURL}
                        alt={displayName}
                        width={28}
                        height={28}
                        className="rounded-full object-cover shadow-sm"
                        onError={() => setImgError(true)}
                    />
                ) : (
                    <div className="w-[28px] h-[28px] rounded-full bg-[#2f2f2f] flex items-center justify-center text-[#e6e6e6] text-xs font-semibold border border-[#3f3f3f]">
                        {userInitial}
                    </div>
                )}
            </Menu.Button>

            <Menu.Items className="absolute right-0 mt-2 w-52 origin-top-right rounded-lg bg-[#252525] border border-[#2f2f2f] shadow-2xl ring-1 ring-black ring-opacity-5 focus:outline-none z-[100] p-1.5 overflow-hidden">
                <div className="px-3 py-3 border-b border-[#2f2f2f] mb-1">
                    <p className="text-sm font-semibold text-[#e6e6e6] truncate">
                        {displayName}
                    </p>
                    {user.email && (
                        <p className="text-[10px] text-[#888] truncate mt-0.5">
                            {user.email}
                        </p>
                    )}
                </div>
                <Menu.Item>
                    {({ active }) => (
                        <button
                            onClick={onLogout}
                            className={`${active ? 'bg-[#2f2f2f] text-[#e6e6e6]' : 'text-[#cccccc]'
                                } group flex w-full items-center rounded-md px-3 py-2 text-sm transition-colors`}
                        >
                            <FiLogOut className="mr-2.5 h-4 w-4 text-[#888]" aria-hidden="true" />
                            Log out
                        </button>
                    )}
                </Menu.Item>
            </Menu.Items>
        </Menu>
    );
};
