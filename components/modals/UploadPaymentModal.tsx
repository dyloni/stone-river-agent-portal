import React from 'react';
import Button from '../ui/Button';

interface UploadPaymentModalProps {
    onClose: () => void;
}

const UploadPaymentModal: React.FC<UploadPaymentModalProps> = ({ onClose }) => {
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-40 flex justify-center items-center p-4">
            <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Upload Proof of Payment</h3>
                <p>Upload UI would go here.</p>
                <div className="flex justify-end pt-4 mt-4">
                    <Button onClick={onClose}>Close</Button>
                </div>
            </div>
        </div>
    );
};

export default UploadPaymentModal;
