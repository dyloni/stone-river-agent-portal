import React, { useState, useMemo } from 'react';
import { Customer, FuneralPackage, MedicalPackage, CashBasedAddon, RequestType, PolicyAdjustmentRequest, Participant, PolicyType } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { calculatePremium } from '../../utils/policyHelpers';
import { MEDICAL_PRICING, CASH_BASED_ADDON_PRICING } from '../../constants';
import Button from '../ui/Button';
import * as firebaseService from '../../utils/firebaseService';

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
    const { showToast } = useToast();
    const [isLoading, setIsLoading] = useState(false);

    // FIX: customer.participants is now an array.
    const customerParticipants = customer.participants || [];
    const [funeralPackage, setFuneralPackage] = useState(customer.funeralPackage);
    const [participantMedicalPackages, setParticipantMedicalPackages] = useState<Record<string, MedicalPackage>>(() =>
        // FIX: The `id` property is now available on participant objects.
        customerParticipants.reduce((acc, p) => ({ ...acc, [p.id]: p.medicalPackage }), {})
    );
    const [participantCashBackAddons, setParticipantCashBackAddons] = useState<Record<string, CashBasedAddon>>(() =>
        // FIX: The `id` property is now available on participant objects.
        customerParticipants.reduce((acc, p) => ({ ...acc, [p.id]: p.cashBackAddon }), {})
    );

    const availableFuneralPackages = useMemo(() => {
        if (customer.policyType === PolicyType.HYBRID) {
            return [FuneralPackage.CHITOMBORWIZI_MUSLIM_STANDARD, FuneralPackage.CHITOMBORWIZI_MUSLIM_PREMIUM];
        }
        return [FuneralPackage.CHITOMBORWIZI_LITE, FuneralPackage.CHITOMBORWIZI_BASIC, FuneralPackage.CHITOMBORWIZI_STANDARD, FuneralPackage.CHITOMBORWIZI_PREMIUM];
    }, [customer.policyType]);

    // FIX: calculatePremium now works correctly as customer.participants is an array.
    const currentPremium = useMemo(() => calculatePremium(customer), [customer]);
    
    const newPremium = useMemo(() => {
        const updatedParticipants = customerParticipants.map(p => ({
            ...p,
            // FIX: The `id` property is now available on participant objects.
            medicalPackage: participantMedicalPackages[p.id],
            cashBackAddon: participantCashBackAddons[p.id],
        }));
        // FIX: calculatePremium now works correctly with an array of participants.
        return calculatePremium({ ...customer, funeralPackage, participants: updatedParticipants });
    }, [customer, funeralPackage, participantMedicalPackages, participantCashBackAddons]);

    const handleMedicalPackageChange = (participantId: string, newPackage: MedicalPackage) => {
        setParticipantMedicalPackages(prev => ({ ...prev, [participantId]: newPackage }));
    };

    const handleCashBackChange = (participantId: string, newPackage: CashBasedAddon) => {
        setParticipantCashBackAddons(prev => ({ ...prev, [participantId]: newPackage }));
    };
    
    // FIX: The `id` property is now available on participant objects.
    const policyholder = customerParticipants.find(p => p.relationship === 'Self')!;
    
    const policyholderMedicalPackage = participantMedicalPackages[policyholder.id];
    const dependentMedicalOptions = useMemo(() => {
        const policyholderPrice = MEDICAL_PRICING[policyholderMedicalPackage as MedicalPackage];
        return Object.values(MedicalPackage).filter(pkg => MEDICAL_PRICING[pkg] <= policyholderPrice);
    }, [policyholderMedicalPackage]);

    const policyholderCashBackPackage = participantCashBackAddons[policyholder.id];
    const dependentCashBackOptions = useMemo(() => {
        const policyholderPrice = CASH_BASED_ADDON_PRICING[policyholderCashBackPackage].premium;
        return Object.values(CashBasedAddon).filter(pkg => CASH_BASED_ADDON_PRICING[pkg].premium <= policyholderPrice);
    }, [policyholderCashBackPackage]);


    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || user.type !== 'agent') return;

        const newParticipantsData = customerParticipants.map(p => ({
            ...p,
            // FIX: The `id` property is now available on participant objects.
            medicalPackage: participantMedicalPackages[p.id],
            cashBackAddon: participantCashBackAddons[p.id],
        }));

        const oldValues = {
            funeralPackage: customer.funeralPackage,
            participants: customer.participants
        };
        
        const newValues = {
            funeralPackage: funeralPackage,
            // FIX: newValues.participants should be an array.
            participants: newParticipantsData
        };

        if (JSON.stringify(oldValues.funeralPackage) === JSON.stringify(newValues.funeralPackage) && JSON.stringify(oldValues.participants) === JSON.stringify(newValues.participants)) {
            showToast('No changes were made to the policy.', 'info');
            return;
        }
        
        setIsLoading(true);
        try {
            const payload = {
                requestType: RequestType.ADJUST_POLICY,
                agentId: user.id,
                customerId: customer.id,
                oldValues,
                newValues,
            };
            await firebaseService.addRequest(payload);
            showToast('Policy adjustment request submitted successfully!', 'success');
            onClose();
        } catch (error: any) {
            showToast(error.message || 'Failed to submit request.', 'error');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-40 flex justify-center items-center p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-lg">
                <form onSubmit={handleSubmit}>
                    <div className="p-6 max-h-[80vh] overflow-y-auto">
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">Adjust Policy for {`${customer.firstName} ${customer.surname}`}</h3>
                        <div className="space-y-4">
                            <Select label="Funeral Package" name="funeralPackage" value={funeralPackage} onChange={(e) => setFuneralPackage(e.target.value as FuneralPackage)}>
                                {availableFuneralPackages.map(p => <option key={p} value={p}>{p}</option>)}
                            </Select>

                            <div>
                                <h4 className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Medical Packages (Per Participant)</h4>
                                <div className="space-y-3 border dark:border-gray-600 rounded-md p-3">
                                    {/* FIX: The `id` property is now available on participant objects. */}
                                    {customerParticipants.map(p => (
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
                            
                             <div>
                                <h4 className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Cash-Based Add-ons (Per Participant)</h4>
                                <div className="space-y-3 border dark:border-gray-600 rounded-md p-3">
                                    {/* FIX: The `id` property is now available on participant objects. */}
                                    {customerParticipants.map(p => (
                                        <div key={p.id} className="grid grid-cols-2 gap-4 items-center">
                                            <label htmlFor={`cashback-${p.id}`} className="font-medium text-gray-800 dark:text-gray-200">
                                                {p.firstName} {p.surname} <span className="text-xs text-gray-500">({p.relationship})</span>
                                            </label>
                                            <select 
                                                id={`cashback-${p.id}`} 
                                                value={participantCashBackAddons[p.id]} 
                                                onChange={(e) => handleCashBackChange(p.id, e.target.value as CashBasedAddon)}
                                                className="block w-full pl-3 pr-10 py-2 text-base bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-pink-500 focus:border-pink-500 sm:text-sm rounded-md"
                                            >
                                                {(p.relationship === 'Self' ? Object.values(CashBasedAddon) : dependentCashBackOptions).map(pkg => (
                                                    <option key={pkg} value={pkg}>{pkg}</option>
                                                ))}
                                            </select>
                                        </div>
                                    ))}
                                </div>
                            </div>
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
                        <Button type="button" variant="secondary" onClick={onClose} disabled={isLoading}>Cancel</Button>
                        <Button type="submit" disabled={isLoading}>{isLoading ? 'Submitting...' : 'Submit Request'}</Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default PolicyAdjustmentModal;
