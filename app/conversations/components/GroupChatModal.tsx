'use client'

import LoadingModal from "@/app/components/LoadingModal";
import Modal from "@/app/components/Modal";
import { User } from "@prisma/client";
import axios from "axios";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FieldValues, SubmitHandler, useForm } from "react-hook-form";
import toast from "react-hot-toast";

interface GroupChatModalProps {
    isOpen?: boolean;
    onClose: () => void;
    users: User[]
}

const GroupChatModal: React.FC<GroupChatModalProps> = ({ isOpen, onClose, users }) => {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false)

    const {
        register, handleSubmit, setValue, watch, formState: { errors }
    } = useForm<FieldValues>({
        defaultValues: {
            name: '',
            members: []
        }
    });

    const members = watch('members')

    const onSubmit: SubmitHandler<FieldValues> = (data) => {
        setIsLoading(true);
        axios.post('/api/conversations', {
            ...data,
            isGroup: true
        })
        .then(() => {
            router.refresh();
            onClose();
              window.location.href = '/conversations';
        })
        .catch(() => toast.error("Something went wrong"))
        .finally(() => setIsLoading(false))
    }

    if (!isOpen) return null;

    return (
        
         <Modal isOpen={isOpen} onClose={onClose}>
            {isLoading && <LoadingModal />}
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            {/* Overlay */}
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

            {/* Modal */}
            <div className="relative w-full max-w-md bg-[#0f0c29] border border-white/10 rounded-2xl shadow-2xl p-6 z-10">
                {/* Header */}
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-white font-bold text-xl">Create Group</h2>
                    <button type="button" onClick={onClose} className="text-gray-400 hover:text-white transition">✕</button>
                </div>

                <form onSubmit={handleSubmit(onSubmit)}>
                    <div className="space-y-4">
                        {/* Group Name */}
                        <div>
                            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                                Group Name
                            </label>
                            <input
                                {...register('name', { required: true })}
                                disabled={isLoading}
                                placeholder="Enter group name..."
                                className={`mt-1 w-full px-4 py-2.5 bg-white/5 border rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 transition ${errors.name ? 'border-red-500' : 'border-white/10'}`}
                            />
                            {errors.name && (
                                <p className="text-red-500 text-xs mt-1">Group name is required</p>
                            )}
                        </div>

                        {/* Members */}
                        <div>
                            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                                Add Members
                            </label>
                            <div className="mt-2 space-y-2 max-h-48 overflow-y-auto">
                                {users.map((user) => {
                                    const isSelected = members.some((m: {value: string}) => m.value === user.id);
                                    return (
                                        <div
                                            key={user.id}
                                            onClick={() => {
                                                if (isSelected) {
                                                    setValue('members', members.filter((m: {value: string}) => m.value !== user.id));
                                                } else {
                                                    setValue('members', [...members, { value: user.id }]);
                                                }
                                            }}
                                            className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition ${
                                                isSelected 
                                                ? 'bg-purple-600/20 border border-purple-500/40' 
                                                : 'bg-white/5 border border-white/10 hover:bg-white/10'
                                            }`}
                                        >
                                            <div className="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center text-white text-sm font-bold">
                                                {user.name?.[0]?.toUpperCase()}
                                            </div>
                                            <div>
                                                <p className="text-white text-sm font-medium">{user.name}</p>
                                                <p className="text-gray-500 text-xs">{user.email}</p>
                                            </div>
                                            {isSelected && (
                                                <div className="ml-auto text-purple-400">✓</div>
                                            )}
                                        </div>
                                    )
                                })}
                            </div>
                            {members.length < 2 && (
                                <p className="text-gray-500 text-xs mt-1">Select at least 2 members</p>
                            )}
                        </div>
                    </div>

                    {/* Buttons */}
                    <div className="flex gap-3 mt-6">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 p-2.5 bg-white/10 text-white rounded-xl hover:bg-white/20 transition"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isLoading || members.length < 2 || !watch('name')}
                            className="flex-1 p-2.5 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl hover:opacity-90 transition disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
                        >
                            {isLoading ? 'Creating...' : 'Create Group'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
        </Modal>
    )
}

export default GroupChatModal