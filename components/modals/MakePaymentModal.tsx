

import React, { useState } from 'react';
import { Customer, PaymentMethod, RequestType, MakePaymentRequest } from '../../types';
import Button from '../ui/Button';
import { useData } from '../../contexts/DataContext';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { calculateOutstandingBalance, getNextPaymentPeriod } from '../../utils/policyHelpers';
import CameraCaptureModal from './CameraCaptureModal';
import * as firebaseService from '../../utils/firebaseService';

interface MakePaymentModalProps {
    customer: Customer;
    onClose: () => void;
}

const MakePaymentModal: React.FC<MakePaymentModalProps> = ({ customer, onClose }) => {
    const { user } = useAuth();
    const { state } = useData();
    const { showToast } = useToast();
    const [isLoading, setIsLoading] = useState(false);
    
    const balance = calculateOutstandingBalance(customer, state.requests);
    const nextPeriod = getNextPaymentPeriod(customer, state.requests);

    const [paymentAmount, setPaymentAmount] = useState(balance.balance > 0 ? balance.balance.toFixed(2) : '');
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PaymentMethod.ECOCASH);
    const [receiptFilename, setReceiptFilename] = useState('');
    const [receiptImage, setReceiptImage] = useState<string | null>(null);
    const [isCameraOpen, setIsCameraOpen] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || user.type !== 'agent' || !paymentAmount || Number(paymentAmount) <= 0) return;

        setIsLoading(true);
        try {
            const payload = {
                requestType: RequestType.MAKE_PAYMENT,
                agentId: user.id,
                customerId: customer.id,
                paymentAmount: Number(paymentAmount),
                paymentType: 'Renewal' as const,
                paymentMethod,
                paymentPeriod: nextPeriod,
                receiptFilename: receiptFilename || 'N/A',
                receiptImage: receiptImage || undefined,
            };

            await firebaseService.addRequest(payload);
            showToast('Payment request submitted successfully!', 'success');
            onClose();
        } catch (error: any) {
             showToast(error.message || 'Failed to submit payment.', 'error');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            <div className="fixed inset-0 bg-black bg-opacity-50 z-40 flex justify-center items-center p-4">
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-md">
                    <form onSubmit={handleSubmit}>
                        <div className="p-6">
                            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">Make Payment for {`${customer.firstName} ${customer.surname}`}</h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">Outstanding Balance: <span className="font-bold">${balance.balance.toFixed(2)}</span> ({balance.cappedMonths} months)</p>
                            
                            <div className="space-y-4">
                                <div>
                                    <label htmlFor="paymentAmount" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Payment Amount</label>
                                    <input id="paymentAmount" type="number" step="0.01" value={paymentAmount} onChange={(e) => setPaymentAmount(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-pink-500 focus:border-pink-500 sm:text-sm" required />
                                </div>
                                <div>
                                    <label htmlFor="paymentMethod" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Payment Method</label>
                                    <select id="paymentMethod" value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)} className="mt-1 block w-full pl-3 pr-10 py-2 text-base bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-pink-500 focus:border-pink-500 sm:text-sm" required>
                                        {Object.values(PaymentMethod).map(method => <option key={method} value={method}>{method}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label htmlFor="receiptFilename" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Receipt Ref / Filename (Optional)</label>
                                    <input id="receiptFilename" type="text" value={receiptFilename} onChange={(e) => setReceiptFilename(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-pink-500 focus:border-pink-500 sm:text-sm" />
                                </div>
                                <div className="space-y-2">
                                    <Button type="button" variant="secondary" className="w-full" onClick={() => setIsCameraOpen(true)}>Scan Proof of Payment</Button>
                                    {receiptImage && (
                                        <div>
                                            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Receipt Preview:</p>
                                            <img src={receiptImage} alt="Receipt preview" className="mt-1 h-24 w-auto rounded border" />
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                        <div className="bg-gray-50 dark:bg-gray-700/50 px-6 py-3 flex justify-end space-x-2 rounded-b-lg">
                            <Button type="button" variant="secondary" onClick={onClose} disabled={isLoading}>Cancel</Button>
                            <Button type="submit" disabled={isLoading}>{isLoading ? 'Submitting...' : 'Submit Payment'}</Button>
                        </div>
                    </form>
                </div>
            </div>
            {isCameraOpen && (
                <CameraCaptureModal
                    onClose={() => setIsCameraOpen(false)}
                    onCapture={(dataUrl) => {
                        setReceiptImage(dataUrl);
                        setIsCameraOpen(false);
                    }}
                />
            )}
        </>
    );
};

export default MakePaymentModal;