import React, { useState, useMemo } from 'react';
import { Customer, FuneralPackage, MedicalPackage, CashBasedAddon, RequestType, EditCustomerDetailsRequest, Participant } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { useData } from '../../contexts/DataContext';
import { useToast } from '../../contexts/ToastContext';
import { calculatePremium } from '../../utils/policyHelpers';
import { MEDICAL_PRICING } from '../../constants';
import Button from '../ui/Button';

interface PolicyAdjustmentModalProps {
    customer: Customer;
    onClose: () => void;
}

const Select: React.FC<React.SelectHTMLAttributes<HTMLSelectElement> & { label: string }> = ({ label, id, children, ...props }) => (
    <div>
        <label htmlFor={id} className="block text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>
        <select id={id} {...props} className="mt-1 block w-full pl-3 pr-10 py-2 text-base bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-pink-500 focus:border-pink-500 sm:text-sm rounded-md">
            {children}
        </select>
    </div>
);

const PolicyAdjustmentModal: React.FC<PolicyAdjustmentModalProps> = ({ customer, onClose }) => {
    const { user } = useAuth();
    const { dispatchWithOffline } = useData();
    const { showToast } = useToast();

    const [funeralPackage, setFuneralPackage] = useState(customer.funeralPackage);
    const [cashBackAddon, setCashBackAddon] = useState(customer.cashBackAddon);
    const [participantMedicalPackages, setParticipantMedicalPackages] = useState<Record<number, MedicalPackage>>(() =>
        customer.participants.reduce((acc, p) => ({ ...acc, [p.id]: p.medicalPackage }), {})
    );

    const currentPremium = useMemo(() => calculatePremium(customer), [customer]);
    
    const newPremium = useMemo(() => {
        const updatedParticipants = customer.participants.map(p => ({
            ...p,
            medicalPackage: participantMedicalPackages[p.id],
        }));
        return calculatePremium({ ...customer, funeralPackage, cashBackAddon, participants: updatedParticipants });
    }, [customer, funeralPackage, cashBackAddon, participantMedicalPackages]);

    const handleMedicalPackageChange = (participantId: number, newPackage: MedicalPackage) => {
        setParticipantMedicalPackages(prev => ({ ...prev, [participantId]: newPackage }));
    };
    
    const policyholder = customer.participants.find(p => p.relationship === 'Self')!;
    const policyholderMedicalPackage = participantMedicalPackages[policyholder.id];

    const dependentMedicalOptions = useMemo(() => {
        const policyholderPrice = MEDICAL_PRICING[policyholderMedicalPackage as MedicalPackage];
        return Object.values(MedicalPackage).filter(pkg => MEDICAL_PRICING[pkg] <= policyholderPrice);
    }, [policyholderMedicalPackage]);


    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || user.type !== 'agent') return;

        const oldValues: Partial<Customer> = {};
        const newValues: Partial<Customer> = {};

        if (funeralPackage !== customer.funeralPackage) {
            oldValues.funeralPackage = customer.funeralPackage;
            newValues.funeralPackage = funeralPackage;
        }
        if (cashBackAddon !== customer.cashBackAddon) {
            oldValues.cashBackAddon = customer.cashBackAddon;
            newValues.cashBackAddon = cashBackAddon;
        }
        
        const updatedParticipants = customer.participants.map(p => ({
            ...p,
            medicalPackage: participantMedicalPackages[p.id],
        }));

        const hasMedicalChanged = JSON.stringify(updatedParticipants) !== JSON.stringify(customer.participants);

        if(hasMedicalChanged) {
            oldValues.participants = customer.participants;
            newValues.participants = updatedParticipants;
        }


        if (Object.keys(newValues).length === 0) {
            showToast('No changes were made to the policy.', 'info');
            return;
        }

        const payload: Omit<EditCustomerDetailsRequest, 'id' | 'status' | 'createdAt' | 'adminNotes'> = {
            requestType: RequestType.EDIT_CUSTOMER_DETAILS,
            agentId: user.id,
            customerId: customer.id,
            oldValues,
            newValues,
        };

        dispatchWithOffline({ type: 'ADD_REQUEST', payload });
        showToast('Policy adjustment request submitted successfully!', 'success');
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-40 flex justify-center items-center p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-lg">
                <form onSubmit={handleSubmit}>
                    <div className="p-6 max-h-[80vh] overflow-y-auto">
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">Adjust Policy for {`${customer.firstName} ${customer.surname}`}</h3>
                        <div className="space-y-4">
                            <Select label="Funeral Package" name="funeralPackage" value={funeralPackage} onChange={(e) => setFuneralPackage(e.target.value as FuneralPackage)}>
                                {Object.values(FuneralPackage).map(p => <option key={p} value={p}>{p}</option>)}
                            </Select>

                            <div>
                                <h4 className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Medical Packages (Per Participant)</h4>
                                <div className="space-y-3 border dark:border-gray-600 rounded-md p-3">
                                    {customer.participants.map(p => (
                                        <div key={p.id} className="grid grid-cols-2 gap-4 items-center">
                                            <label htmlFor={`medical-${p.id}`} className="font-medium text-gray-800 dark:text-gray-200">
                                                {p.firstName} {p.surname} <span className="text-xs text-gray-500">({p.relationship})</span>
                                            </label>
                                            <select 
                                                id={`medical-${p.id}`} 
                                                value={participantMedicalPackages[p.id]} 
                                                onChange={(e) => handleMedicalPackageChange(p.id, e.target.value as MedicalPackage)}
                                                className="block w-full pl-3 pr-10 py-2 text-base bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-pink-500 focus:border-pink-500 sm:text-sm rounded-md"
                                            >
                                                {(p.relationship === 'Self' ? Object.values(MedicalPackage) : dependentMedicalOptions).map(pkg => (
                                                    <option key={pkg} value={pkg}>{pkg}</option>
                                                ))}
                                            </select>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            
                            <Select label="Cash-Based Addon" name="cashBackAddon" value={cashBackAddon} onChange={(e) => setCashBackAddon(e.target.value as CashBasedAddon)}>
                                {Object.values(CashBasedAddon).map(p => <option key={p} value={p}>{p}</option>)}
                            </Select>
                        </div>
                        <div className="mt-6 flex justify-between items-center p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                            <div>
                                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Current Premium</p>
                                <p className="text-lg font-bold text-gray-800 dark:text-gray-200">${currentPremium.toFixed(2)}</p>
                            </div>
                            <div className="text-gray-400 dark:text-gray-500">&rarr;</div>
                            <div>
                                <p className="text-sm font-medium text-pink-600 dark:text-pink-400">New Premium</p>
                                <p className="text-lg font-bold text-pink-600 dark:text-pink-400">${newPremium.toFixed(2)}</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-700/50 px-6 py-3 flex justify-end space-x-2 rounded-b-lg">
                        <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
                        <Button type="submit">Submit Request</Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default PolicyAdjustmentModal;
