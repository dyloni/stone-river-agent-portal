import React, { useState, useMemo } from 'react';
import { useData } from '../../contexts/DataContext';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { Customer, PaymentMethod, RequestType, MakePaymentRequest } from '../../types';
import { calculateOutstandingBalance, getNextPaymentPeriod, calculatePremium } from '../../utils/policyHelpers';
import PolicyStatusBadge from '../../components/ui/PolicyStatusBadge';
import { getEffectivePolicyStatus } from '../../utils/statusHelpers';
import CameraCaptureModal from '../../components/modals/CameraCaptureModal';
import PolicyAdjustmentModal from '../../components/modals/PolicyAdjustmentModal';
import * as firebaseService from '../../utils/firebaseService';

const DetailItem: React.FC<{ label: string, value: string | React.ReactNode }> = ({ label, value }) => (
    <div>
        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{label}</p>
        <p className="mt-1 text-base font-semibold text-gray-900 dark:text-gray-200">{value}</p>
    </div>
);

const PaymentPage: React.FC = () => {
    const { user } = useAuth();
    const { state } = useData();
    const { showToast } = useToast();
    const { customers, requests } = state;
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

    const [paymentAmount, setPaymentAmount] = useState('');
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PaymentMethod.ECOCASH);
    const [receiptFilename, setReceiptFilename] = useState('');
    const [receiptImage, setReceiptImage] = useState<string | null>(null);
    const [isCameraOpen, setIsCameraOpen] = useState(false);
    const [isAdjustModalOpen, setIsAdjustModalOpen] = useState(false);

    const myCustomers = useMemo(() => {
        return customers.filter(c => c.assignedAgentId === user?.id);
    }, [customers, user?.id]);

    const searchResults = useMemo(() => {
        if (!searchTerm) return [];
        const lowercasedTerm = searchTerm.toLowerCase();
        return myCustomers.filter(c =>
            `${c.firstName} ${c.surname}`.toLowerCase().includes(lowercasedTerm) ||
            c.policyNumber.toLowerCase().includes(lowercasedTerm)
        ).slice(0, 5);
    }, [myCustomers, searchTerm]);

    const handleSelectCustomer = (customer: Customer) => {
        setSelectedCustomer(customer);
        setSearchTerm('');
        const balance = calculateOutstandingBalance(customer, requests);
        setPaymentAmount(balance.balance > 0 ? balance.balance.toFixed(2) : calculatePremium(customer).toFixed(2));
        setReceiptImage(null);
    };
    
    const handleClearSelection = () => {
        setSelectedCustomer(null);
        setPaymentAmount('');
        setReceiptFilename('');
        setReceiptImage(null);
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || user.type !== 'agent' || !selectedCustomer || !paymentAmount || Number(paymentAmount) <= 0) return;

        const nextPeriod = getNextPaymentPeriod(selectedCustomer, requests);
        
        const payload: Omit<MakePaymentRequest, 'id' | 'status' | 'createdAt' | 'adminNotes'> = {
            requestType: RequestType.MAKE_PAYMENT,
            agentId: user.id,
            customerId: selectedCustomer.id,
            paymentAmount: Number(paymentAmount),
            paymentType: 'Renewal',
            paymentMethod,
            paymentPeriod: nextPeriod,
            receiptFilename: receiptFilename || 'N/A',
            receiptImage: receiptImage || undefined,
        };
        
        // FIX: Replaced non-existent dispatchWithOffline with a direct call to firebaseService.
        try {
            await firebaseService.addRequest(payload);
            showToast(`Payment request for ${selectedCustomer.firstName} submitted!`, 'success');
            handleClearSelection();
        } catch (error: any) {
            showToast(error.message || 'Failed to submit payment request.', 'error');
        }
    };
    
    // FIX: Accessing participants from an array is now correct.
    const selfParticipant = useMemo(() => selectedCustomer?.participants.find(p => p.relationship === 'Self'), [selectedCustomer]);

    return (
        <div className="space-y-6 max-w-6xl mx-auto">
            {!selectedCustomer ? (
                 <>
                    <h2 className="text-3xl font-extrabold text-gray-800 dark:text-gray-100">Make a Payment</h2>
                    <Card title="Find Customer">
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Search for a customer by name or policy number.</p>
                        <div className="relative">
                            <input
                                type="text"
                                placeholder="Start typing..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full px-4 py-3 text-gray-900 bg-gray-50 dark:bg-gray-700 dark:text-gray-200 border-2 border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
                            />
                            {searchResults.length > 0 && (
                                <ul className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg shadow-lg">
                                    {searchResults.map(c => (
                                        <li key={c.id} onClick={() => handleSelectCustomer(c)} className="px-4 py-2 hover:bg-pink-50 dark:hover:bg-pink-900/50 cursor-pointer">
                                            {c.firstName} {c.surname} ({c.policyNumber})
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </Card>
                </>
            ) : (
                <>
                    <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                         <h2 className="text-3xl font-extrabold text-gray-800 dark:text-gray-100">
                             Policy for {`${selectedCustomer.firstName} ${selectedCustomer.surname}`}
                         </h2>
                        <Button variant="secondary" onClick={handleClearSelection}>
                            Search for another Customer
                        </Button>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                        <div className="lg:col-span-2 space-y-6">
                            <Card title="Policy Details">
                                <div className="grid grid-cols-2 gap-6">
                                    <DetailItem label="Policy Number" value={selectedCustomer.policyNumber} />
                                    <DetailItem label="Status" value={<PolicyStatusBadge status={getEffectivePolicyStatus(selectedCustomer, requests)} />} />
                                    {/* FIX: calculatePremium now works correctly. */}
                                    <DetailItem label="Monthly Premium" value={`$${calculatePremium(selectedCustomer).toFixed(2)}`} />
                                    <DetailItem label="Funeral Package" value={selectedCustomer.funeralPackage} />
                                    {/* FIX: Correctly access medicalPackage from the 'Self' participant. */}
                                    <DetailItem label="Medical Add-on" value={selfParticipant?.medicalPackage || 'None'} />
                                </div>
                                <Button onClick={() => setIsAdjustModalOpen(true)} variant="secondary" className="w-full mt-6">Adjust Policy</Button>
                            </Card>
                            <Card title="Participants">
                                <ul className="divide-y divide-gray-200 dark:divide-gray-700">
                                   {/* FIX: .map() now works correctly on the participants array. */}
                                   {selectedCustomer.participants.map(p => (
                                       <li key={p.id} className="py-3">
                                           <p className="font-medium text-gray-900 dark:text-gray-200">{`${p.firstName} ${p.surname}`}</p>
                                           <p className="text-sm text-gray-500 dark:text-gray-400">{p.relationship}</p>
                                       </li>
                                   ))}
                                </ul>
                            </Card>
                        </div>
                        <div className="lg:col-span-1">
                             <Card title="Make a Payment">
                                <form onSubmit={handleSubmit} className="space-y-4">
                                    <div>
                                        <label htmlFor="paymentAmount" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Payment Amount</label>
                                        <input id="paymentAmount" type="number" step="0.01" value={paymentAmount} onChange={(e) => setPaymentAmount(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-pink-500 focus:border-pink-500 sm:text-sm" required />
                                    </div>
                                    <div>
                                        <label htmlFor="paymentMethod" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Payment Method</label>
                                        <select id="paymentMethod" value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)} className="mt-1 block w-full pl-3 pr-10 py-2 text-base bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-pink-500 focus:border-pink-500 sm:text-sm" required>
                                            {Object.values(PaymentMethod).map(method => <option key={method} value={method}>{method}</option>)}
                                        </select>
                                    </div>
                                    <div>
                                        <label htmlFor="receiptFilename" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Receipt Ref (Optional)</label>
                                        <input id="receiptFilename" type="text" value={receiptFilename} onChange={(e) => setReceiptFilename(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-pink-500 focus:border-pink-500 sm:text-sm" />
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
                                    <div className="pt-4">
                                         <Button type="submit" className="w-full">Submit Payment Request</Button>
                                    </div>
                                </form>
                            </Card>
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
                    {isAdjustModalOpen && (
                        <PolicyAdjustmentModal customer={selectedCustomer} onClose={() => setIsAdjustModalOpen(false)} />
                    )}
                </>
            )}
        </div>
    );
};

export default PaymentPage;
