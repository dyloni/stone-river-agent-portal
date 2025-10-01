import React, { useState } from 'react';
import { Customer, RequestType, FileClaimRequest, Participant } from '../../types';
import Button from '../ui/Button';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import * as firebaseService from '../../utils/firebaseService';

interface FileClaimModalProps {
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

const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement> & { label: string }> = ({ label, id, ...props }) => (
    <div>
        <label htmlFor={id} className="block text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>
        <input id={id} {...props} className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-pink-500 focus:border-pink-500 sm:text-sm" />
    </div>
);

const Textarea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string }> = ({ label, id, ...props }) => (
    <div>
        <label htmlFor={id} className="block text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>
        <textarea id={id} {...props} className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-pink-500 focus:border-pink-500 sm:text-sm" />
    </div>
);

const FileClaimModal: React.FC<FileClaimModalProps> = ({ customer, onClose }) => {
    const { user } = useAuth();
    const { showToast } = useToast();
    const [isLoading, setIsLoading] = useState(false);
    // FIX: customer.participants is now an array.
    const customerParticipants: Participant[] = customer.participants || [];
    // FIX: The `id` property is now available on participant objects.
    const [participantId, setParticipantId] = useState<string | ''>(customerParticipants[0]?.id || '');
    const [claimType, setClaimType] = useState<'Death' | 'Medical'>('Death');
    const [incidentDate, setIncidentDate] = useState('');
    const [details, setDetails] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || user.type !== 'agent' || !participantId || isLoading) return;
        
        setIsLoading(true);
        try {
            const payload = {
                requestType: RequestType.FILE_CLAIM,
                agentId: user.id,
                customerId: customer.id,
                participantId: participantId,
                claimType,
                incidentDate,
                details
            };
            await firebaseService.addRequest(payload);
            showToast('Claim request submitted successfully!', 'success');
            onClose();
        } catch (error) {
            showToast('Failed to submit claim.', 'error');
        } finally {
            setIsLoading(false);
        }
    };
    
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-40 flex justify-center items-center p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-md">
                <form onSubmit={handleSubmit}>
                    <div className="p-6">
                        <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">File Claim for {`${customer.firstName} ${customer.surname}`}</h3>
                        <div className="space-y-4">
                            <Select label="Participant" value={participantId} onChange={(e) => setParticipantId(e.target.value)} required>
                                {/* FIX: The `id` property is now available on participant objects. */}
                                {customerParticipants.map(p => (
                                    <option key={p.id} value={p.id}>{`${p.firstName} ${p.surname} (${p.relationship})`}</option>
                                ))}
                            </Select>
                            <Select label="Claim Type" value={claimType} onChange={(e) => setClaimType(e.target.value as any)} required>
                                <option value="Death">Death Claim</option>
                                <option value="Medical">Medical Claim</option>
                            </Select>
                             <Input label="Date of Incident" type="date" value={incidentDate} onChange={(e) => setIncidentDate(e.target.value)} required />
                             <Textarea label="Claim Details" value={details} onChange={(e) => setDetails(e.target.value)} rows={3} placeholder="Provide a brief description of the incident." required />
                        </div>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-700/50 px-6 py-3 flex justify-end space-x-2 rounded-b-lg">
                        <Button type="button" variant="secondary" onClick={onClose} disabled={isLoading}>Cancel</Button>
                        <Button type="submit" disabled={isLoading}>
                            {isLoading ? 'Submitting...' : 'Submit Claim'}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default FileClaimModal;
