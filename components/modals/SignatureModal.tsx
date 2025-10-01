import React, { useRef } from 'react';
import Button from '../ui/Button';
import SignaturePad from '../ui/SignaturePad';

interface SignatureModalProps {
    onClose: () => void;
    onSave: (signatureDataUrl: string) => void;
}

const SignatureModal: React.FC<SignatureModalProps> = ({ onClose, onSave }) => {
    const signaturePadRef = useRef<{ clear: () => void; getSignature: () => string | null }>(null);

    const handleClear = () => {
        signaturePadRef.current?.clear();
    };

    const handleSave = () => {
        const signature = signaturePadRef.current?.getSignature();
        if (signature) {
            onSave(signature);
        }
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-lg">
                <div className="p-6">
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">Please Sign Below</h3>
                    <SignaturePad ref={signaturePadRef} />
                </div>
                <div className="bg-gray-50 dark:bg-gray-700/50 px-6 py-3 flex justify-between rounded-b-lg">
                    <Button type="button" variant="secondary" onClick={handleClear}>Clear</Button>
                    <div className="flex gap-2">
                        <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
                        <Button type="button" onClick={handleSave}>Save Signature</Button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SignatureModal;