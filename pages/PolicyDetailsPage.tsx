import React, { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useData } from '../contexts/DataContext';
import { useAuth } from '../contexts/AuthContext';
import { AppRequest, Customer, Participant } from '../types';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import PolicyStatusBadge from '../components/ui/PolicyStatusBadge';
import { getEffectivePolicyStatus, getPaymentHistory } from '../utils/statusHelpers';
import { calculatePremium } from '../utils/policyHelpers';
import Logo from '../components/ui/Logo';

// Modals
import MakePaymentModal from '../components/modals/MakePaymentModal';
import EditCustomerModal from '../components/modals/EditCustomerModal';
import AddDependentModal from '../components/modals/AddDependentModal';
import FileClaimModal from '../components/modals/FileClaimModal';
import PolicyAdjustmentModal from '../components/modals/PolicyAdjustmentModal';
import ViewRequestModal from '../components/modals/ViewRequestModal';
import ReceiptViewerModal from '../components/modals/ReceiptViewerModal';

const DetailItem: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
    <div className="py-2">
        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{label}</p>
        <p className="mt-1 text-base font-semibold text-gray-900 dark:text-gray-200">{value}</p>
    </div>
);

const ParticipantAccordionItem: React.FC<{ participant: Participant, customer: Customer, defaultOpen?: boolean }> = ({ participant, customer, defaultOpen = false }) => {
    const [isOpen, setIsOpen] = useState(defaultOpen);
    const memberId = `${customer.policyNumber}-${participant.memberSuffix}`;

    return (
        <li className="py-4 border-b border-gray-200 dark:border-gray-700 last:border-b-0">
            <button onClick={() => setIsOpen(!isOpen)} className="w-full flex justify-between items-center text-left">
                <div>
                    <p className="font-bold text-lg text-gray-900 dark:text-gray-100">{participant.firstName} {participant.surname}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{participant.relationship}</p>
                </div>
                <div className="text-right">
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Member ID: {memberId}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Medical: {participant.medicalPackage}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Cash Back: {participant.cashBackAddon}</p>
                </div>
                 <svg xmlns="http://www.w3.org/2000/svg" className={`h-6 w-6 transform transition-transform ${isOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
            </button>
            <div className={`mt-4 pl-4 border-l-2 border-pink-500 transition-all duration-300 overflow-hidden ${isOpen || document.querySelector('.print-container') ? 'max-h-screen' : 'max-h-0'}`}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6">
                    <DetailItem label="National ID" value={participant.idNumber || 'N/A'} />
                    <DetailItem label="Date of Birth" value={new Date(participant.dateOfBirth).toLocaleDateString()} />
                    <DetailItem label="Gender" value={participant.gender} />
                    <DetailItem label="Primary Phone" value={participant.phone || 'N/A'} />
                    <DetailItem label="Secondary Phone" value={participant.phone2 || 'N/A'} />
                    <DetailItem label="Email" value={participant.email || 'N/A'} />
                    <DetailItem label="Address" value={`${participant.streetAddress || ''}, ${participant.town || ''}`} />
                </div>
            </div>
        </li>
    );
}

const PolicyDetailsPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { state } = useData();
    const { user } = useAuth();
    const [modal, setModal] = useState<string | null>(null);
    const [selectedRequest, setSelectedRequest] = useState<AppRequest | null>(null);
    const [selectedReceipt, setSelectedReceipt] = useState<string | null>(null);

    const customer = useMemo(
        // FIX: Compare string IDs directly.
        () => state.customers.find(c => c.id === id),
        [state.customers, id]
    );

    const effectiveStatus = useMemo(() => {
        if (!customer) return null;
        return getEffectivePolicyStatus(customer, state.requests);
    }, [customer, state.requests]);

    const monthlyPremium = useMemo(() => {
        if (!customer) return 0;
        // FIX: calculatePremium now works correctly as customer.participants is an array.
        return calculatePremium(customer);
    }, [customer]);

    const paymentHistory = useMemo(() => {
        if (!customer) return [];
        return getPaymentHistory(customer, state.requests);
    }, [customer, state.requests]);

    const agent = useMemo(() => {
        if (!customer) return null;
        return state.agents.find(a => a.id === customer.assignedAgentId);
    }, [customer, state.agents]);

    const policyholderParticipant = useMemo(() => {
        if (!customer) return null;
        // FIX: .find() method now works correctly on the participants array.
        return customer.participants.find(p => p.relationship === 'Self');
    }, [customer]);

    if (!customer || !effectiveStatus) {
        return (
            <div className="text-center">
                <h2 className="text-2xl font-semibold">Customer not found</h2>
                <Button onClick={() => navigate(-1)} className="mt-4">Go Back</Button>
            </div>
        );
    }
    
    const openModal = (modalName: string) => setModal(modalName);
    const closeModal = () => setModal(null);

    return (
        <div className="print-container">
             {/* Print-only Header */}
            <div className="hidden print:block mb-8">
                <Logo />
                <hr className="my-4" />
                <h1 className="text-2xl font-bold text-center">Policy Document</h1>
            </div>

            <div className="space-y-8">
                <div className="flex flex-col md:flex-row justify-between md:items-start print:hidden">
                    <div>
                        <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100">{`${customer.firstName} ${customer.surname}`}</h2>
                        <p className="mt-1 text-gray-600 dark:text-gray-400">Policy #{customer.policyNumber}</p>
                    </div>
                    <PolicyStatusBadge status={effectiveStatus} className="mt-4 md:mt-0 text-base px-4 py-2" />
                </div>

                {/* Action Buttons */}
                {user?.type === 'agent' && (
                    <Card className="print:hidden">
                        <div className="flex flex-wrap gap-3">
                            <Button onClick={() => openModal('payment')}>Make Payment</Button>
                            <Button onClick={() => openModal('editCustomer')} variant="secondary">Edit Details</Button>
                            <Button onClick={() => openModal('addDependent')} variant="secondary">Add Participant</Button>
                            <Button onClick={() => openModal('adjustPolicy')} variant="secondary">Adjust Policy</Button>
                            <Button onClick={() => openModal('fileClaim')} variant="danger">File Claim</Button>
                            <Button onClick={() => window.print()} variant="secondary">Print Policy</Button>
                        </div>
                    </Card>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                    <div className="lg:col-span-2 space-y-8">
                         <Card title="Policy Details">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-x-6">
                                <DetailItem label="Policy Number" value={customer.policyNumber} />
                                <DetailItem label="Status" value={<PolicyStatusBadge status={effectiveStatus} />} />
                                <DetailItem label="Monthly Premium" value={`$${monthlyPremium.toFixed(2)}`} />
                                <DetailItem label="Policy Type" value={customer.policyType} />
                                <DetailItem label="Policy Start Date" value={new Date(customer.policyStartDate).toLocaleDateString()} />
                                <DetailItem label="Assigned Agent" value={agent ? `${agent.firstName} ${agent.surname}` : 'N/A'} />
                                <DetailItem label="Funeral Package" value={customer.funeralPackage} />
                            </div>
                        </Card>

                        <Card title="Policyholder Details">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6">
                                <DetailItem label="Full Name" value={`${customer.firstName} ${customer.surname}`} />
                                {policyholderParticipant && (
                                    <DetailItem label="Member ID" value={`${customer.policyNumber}-${policyholderParticipant.memberSuffix}`} />
                                )}
                                <DetailItem label="National ID" value={customer.idNumber} />
                                <DetailItem label="Date of Birth" value={new Date(customer.dateOfBirth).toLocaleDateString()} />
                                <DetailItem label="Branch" value={customer.branch} />
                                <DetailItem label="Primary Phone" value={customer.phone} />
                                <DetailItem label="Secondary Phone" value={customer.phone2 || 'N/A'} />
                                <DetailItem label="Email" value={customer.email} />
                                <DetailItem label="Address" value={`${customer.streetAddress}, ${customer.town}`} />
                            </div>
                             {customer.signatureImage && (
                                <div className="mt-6 pt-4 border-t dark:border-gray-700">
                                    <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400">Signature on File</h4>
                                    <img src={customer.signatureImage} alt="Signature" className="mt-2 max-h-24 w-auto border rounded bg-white p-2" />
                                </div>
                            )}
                        </Card>

                        <Card title="Package Participants Details">
                            <ul className="divide-y divide-gray-200 dark:divide-gray-700">
                                {/* FIX: .map() now works correctly on the participants array. */}
                                {customer.participants.map(p => (
                                    <ParticipantAccordionItem key={p.id} participant={p} customer={customer} defaultOpen={p.relationship === 'Self'} />
                                ))}
                            </ul>
                        </Card>
                    </div>

                    <div className="lg:col-span-1 print:hidden">
                        <Card title="Payment History">
                            {paymentHistory.length > 0 ? (
                                <ul className="space-y-4">
                                    {paymentHistory.map(item => (
                                        <li key={item.id} className="flex justify-between items-center">
                                            <div>
                                                <p className="font-semibold text-gray-800 dark:text-gray-200">{item.description}</p>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">{new Date(item.date).toLocaleDateString()}</p>
                                            </div>
                                            <div className="text-right">
                                                <p className={`font-bold ${item.status === 'Paid' ? 'text-green-600 dark:text-green-400' : 'text-yellow-600 dark:text-yellow-400'}`}>${item.amount?.toFixed(2)}</p>
                                                {item.receiptFilename && (
                                                    <button onClick={() => setSelectedReceipt(item.receiptFilename!)} className="text-xs text-pink-600 hover:underline">View Receipt</button>
                                                )}
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="text-center text-gray-500 dark:text-gray-400 py-4">No payment history found.</p>
                            )}
                        </Card>
                    </div>
                </div>

                {/* Modals */}
                {modal === 'payment' && <MakePaymentModal customer={customer} onClose={closeModal} />}
                {modal === 'editCustomer' && <EditCustomerModal customer={customer} onClose={closeModal} />}
                {modal === 'addDependent' && <AddDependentModal customer={customer} onClose={closeModal} />}
                {modal === 'fileClaim' && <FileClaimModal customer={customer} onClose={closeModal} />}
                {modal === 'adjustPolicy' && <PolicyAdjustmentModal customer={customer} onClose={closeModal} />}
                {selectedRequest && <ViewRequestModal request={selectedRequest} onClose={() => setSelectedRequest(null)} />}
                {selectedReceipt && <ReceiptViewerModal filename={selectedReceipt} onClose={() => setSelectedReceipt(null)} />}
            </div>
        </div>
    );
};

export default PolicyDetailsPage;
