'use client'

import Modal from '@/app/components/Modal'
import Image from 'next/image'
import { IoClose } from 'react-icons/io5'

interface ImageModalProps {
    isOpen?: boolean;
    onClose: () => void;
    src?: string | null;
}

const ImageModal: React.FC<ImageModalProps> = ({ isOpen, onClose, src }) => {
    if (!src) return null;

    return (
        <Modal isOpen={isOpen} onClose={onClose}>
            <div className="relative flex items-center justify-center p-4">
                {/* Cross button */}
                <button
                    onClick={onClose}
                    className="absolute top-2 right-2 z-10 p-1.5 rounded-full bg-black/50 text-white hover:bg-black/80 transition"
                >
                    <IoClose size={20} />
                </button>

                {/* Image */}
                <Image
                    alt="Image"
                    src={src}
                    width={600}
                    height={600}
                    className="object-cover rounded-2xl"
                />
            </div>
        </Modal>
    )
}

export default ImageModal