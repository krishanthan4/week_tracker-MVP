import { Dialog, Transition } from '@headlessui/react';
import React, { Fragment } from 'react';
import { FaExclamationTriangle } from 'react-icons/fa';

interface ConfirmationModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    isDestructive?: boolean;
}

export function ConfirmationModal({
    isOpen,
    onClose,
    onConfirm,
    title,
    message,
    confirmText = "Confirm",
    cancelText = "Cancel",
    isDestructive = false,
}: ConfirmationModalProps) {
    return (
        <Transition appear show={isOpen} as={Fragment}>
            <Dialog as="div" className="relative z-[60]" onClose={onClose}>
                <Transition.Child
                    as={Fragment}
                    enter="ease-out duration-300"
                    enterFrom="opacity-0"
                    enterTo="opacity-100"
                    leave="ease-in duration-200"
                    leaveFrom="opacity-100"
                    leaveTo="opacity-0"
                >
                    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" />
                </Transition.Child>

                <div className="fixed inset-0 overflow-y-auto">
                    <div className="flex min-h-full items-center justify-center p-4 text-center">
                        <Transition.Child
                            as={Fragment}
                            enter="ease-out duration-300"
                            enterFrom="opacity-0 scale-95"
                            enterTo="opacity-100 scale-100"
                            leave="ease-in duration-200"
                            leaveFrom="opacity-100 scale-100"
                            leaveTo="opacity-0 scale-95"
                        >
                            <Dialog.Panel className="w-full max-w-[400px] transform overflow-hidden rounded-2xl bg-[#191919] border border-[#2f2f2f] shadow-xl transition-all text-left">
                                <div className="p-5">
                                    <div className="flex items-start gap-4">
                                        <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${isDestructive ? 'bg-[#ff5656]/10 text-[#ff5656]' : 'bg-[#2f2f2f] text-[#e6e6e6]'}`}>
                                            <FaExclamationTriangle size={18} />
                                        </div>

                                        <div className="flex-1">
                                            <Dialog.Title as="h3" className="text-[16px] font-bold text-[#e6e6e6] tracking-tight mb-1.5">
                                                {title}
                                            </Dialog.Title>
                                            <p className="text-[13px] text-[#999999] leading-relaxed">
                                                {message}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="px-5 py-4 bg-[#1e1e1e] border-t border-[#2f2f2f] flex justify-end gap-2.5">
                                    <button
                                        onClick={onClose}
                                        className="px-3 py-1.5 text-[13px] font-medium text-[#999999] hover:text-[#e6e6e6] transition-colors"
                                    >
                                        {cancelText}
                                    </button>
                                    <button
                                        onClick={() => {
                                            onConfirm();
                                            onClose();
                                        }}
                                        className={`px-3 py-1.5 text-[13px] font-medium rounded transition-colors ${isDestructive
                                                ? 'bg-[#ff5656] hover:bg-[#ff3333] text-white'
                                                : 'bg-[#2f2f2f] hover:bg-[#3f3f3f] text-[#e6e6e6] border border-[#3f3f3f]'
                                            }`}
                                    >
                                        {confirmText}
                                    </button>
                                </div>
                            </Dialog.Panel>
                        </Transition.Child>
                    </div>
                </div>
            </Dialog>
        </Transition>
    );
}