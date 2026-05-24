'use client'
import Avatar from '@/app/components/Avatar'
import useOtherUser from '@/app/hooks/useOtherUser'
import { Conversation, User } from '@prisma/client'
import Link from 'next/link'
import { useMemo, useState } from 'react'
import { HiChevronLeft, HiTrash } from 'react-icons/hi'
import { HiEllipsisHorizontal } from 'react-icons/hi2'
import { format } from 'date-fns'
import axios from 'axios'
import { useRouter } from 'next/navigation'
import useConversation from '@/app/hooks/useConversation'
import LoadingModal from '@/app/components/LoadingModal'

interface HeaderProps {
    conversation: Conversation & {
        users: User[]
    }
}

const Header: React.FC<HeaderProps> = ({ conversation }) => {
    const otherUser = useOtherUser(conversation);
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [settingsOpen, setSettingsOpen] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [muted, setMuted] = useState(false);
    const [theme, setTheme] = useState<'dark' | 'light'>('dark');
    const router = useRouter();
    const { conversationId } = useConversation();

    const statusText = useMemo(() => {
        if (conversation.isGroup) {
            return `${conversation.users.length} members`;
        }
        return 'Active'
    }, [conversation])

    const joinedDate = useMemo(() => {
        return format(new Date(otherUser.createdAt), 'PP');
    }, [otherUser.createdAt]);

    // Delete handler
    const handleDelete = () => {
        setIsDeleting(true);
        axios.delete(`/api/conversations/${conversationId}/seen`)
            .then(() => {
                setDrawerOpen(false);
                router.push('/conversations');
                router.refresh();
                  window.location.href = '/conversations';
            })
            .catch(() => alert('Something went wrong!'))
            .finally(() => setIsDeleting(false));
    }

    return (
        <>
         {isDeleting && <LoadingModal />}
            <div className="bg-[#0f0c29]/80 backdrop-blur-xl w-full flex border-b border-white/10 sm:px-4 py-3 px-4 lg:px-6 justify-between items-center shadow-sm">
                <div className="flex gap-3 items-center">
                    <Link
                        href="/conversations"
                        className="lg:hidden block text-purple-400 hover:text-purple-300 transition cursor-pointer"
                    >
                        <HiChevronLeft size={32} />
                    </Link>
                    <Avatar user={otherUser} />
                    <div className="flex flex-col">
                        <div className="text-white font-bold">
                            {conversation.name || otherUser?.name}
                        </div>
                        <div className="text-xs font-medium text-purple-400">
                            {statusText}
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    {/* Settings icon */}
                    <button
                        onClick={() => setSettingsOpen(true)}
                        className="text-gray-400 hover:text-purple-400 transition text-sm font-medium"
                    >
                        ⚙️
                    </button>
                    <HiEllipsisHorizontal
                        size={32}
                        onClick={() => setDrawerOpen(true)}
                        className="text-gray-400 cursor-pointer hover:text-purple-400 transition"
                    />
                </div>
            </div>

            {/* Profile Drawer */}
            {drawerOpen && (
                <div className="fixed inset-0 z-50 flex justify-end">
                    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setDrawerOpen(false)} />
                    <div className="relative w-80 bg-[#0f0c29] border-l border-white/10 h-full shadow-2xl p-6 flex flex-col z-10">
                        <button onClick={() => setDrawerOpen(false)} className="text-gray-400 hover:text-white self-end p-2 transition">✕</button>

                        <div className="flex flex-col items-center gap-4 mt-4">
                            <Avatar user={otherUser} />
                            <div className="text-center">
                                <div className="text-white font-bold text-xl">{conversation.name || otherUser?.name}</div>
                                <div className="text-purple-400 text-sm mt-1">{statusText}</div>
                            </div>
                        </div>

                        <div className="mt-8 space-y-6">
                            {!conversation.isGroup && (
                                <div>
                                    <dt className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Email</dt>
                                    <dd className="text-sm text-gray-200 mt-1">{otherUser?.email}</dd>
                                </div>
                            )}
                            <div>
                                <dt className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Joined</dt>
                                <dd className="text-sm text-gray-200 mt-1">{joinedDate}</dd>
                            </div>
                        </div>

                        <div className="mt-auto pb-10">
                            {/* Delete button */}
                            {!confirmDelete ? (
                                <button
                                    onClick={() => setConfirmDelete(true)}
                                    className="w-full flex items-center justify-center gap-2 p-3 bg-red-500/10 border border-red-500/20 text-red-500 rounded-xl hover:bg-red-500/20 transition group"
                                >
                                    <HiTrash size={20} />
                                    <span className="font-semibold">Delete Chat</span>
                                </button>
                            ) : (
                                // Confirmation
                                <div className="flex flex-col gap-2">
                                    <p className="text-white text-sm text-center">Are you sure?</p>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={handleDelete}
                                            disabled={isDeleting}
                                            className="flex-1 p-2 bg-red-500 text-white rounded-xl hover:bg-red-600 transition disabled:opacity-50"
                                        >
                                            {isDeleting ? 'Deleting...' : 'Yes, Delete'}
                                        </button>
                                        <button
                                            onClick={() => setConfirmDelete(false)}
                                            className="flex-1 p-2 bg-white/10 text-white rounded-xl hover:bg-white/20 transition"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Settings Modal */}
            {settingsOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center">
                    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSettingsOpen(false)} />
                    <div className="relative w-96 bg-[#0f0c29] border border-white/10 rounded-2xl shadow-2xl p-6 z-10">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-white font-bold text-xl">Settings</h2>
                            <button onClick={() => setSettingsOpen(false)} className="text-gray-400 hover:text-white transition">✕</button>
                        </div>

                        <div className="space-y-6">
                            {/* Notifications */}
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-white font-medium">Mute Notifications</p>
                                    <p className="text-gray-500 text-xs">Turn off notifications for this chat</p>
                                </div>
                                <button
                                    onClick={() => setMuted(!muted)}
                                    className={`w-12 h-6 rounded-full transition-colors ${muted ? 'bg-purple-600' : 'bg-white/20'}`}
                                >
                                    <div className={`w-5 h-5 bg-white rounded-full shadow transition-transform mx-0.5 ${muted ? 'translate-x-6' : 'translate-x-0'}`} />
                                </button>
                            </div>
                           

                            {/* Conversation info */}
                            {conversation.isGroup && (
                                <div>
                                    <p className="text-white font-medium mb-2">Group Members</p>
                                    <div className="space-y-2">
                                        {conversation.users.map((user) => (
                                            <div key={user.id} className="flex items-center gap-2">
                                                <div className="w-2 h-2 bg-purple-400 rounded-full" />
                                                <span className="text-gray-300 text-sm">{user.name}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}

export default Header