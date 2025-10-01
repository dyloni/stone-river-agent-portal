import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import Button from '../ui/Button';
import { Agent } from '../../types';
import CameraCaptureModal from './CameraCaptureModal';
import * as firebaseService from '../../utils/firebaseService';

interface CreateAgentModalProps {
    onClose: () => void;
}

// FIX: This type now matches the expected parameter type in firebaseService.createAgent.
type NewAgentData = Omit<Agent, 'id' | 'type' | 'profilePicture' | 'status' | 'assigningAdminId' | 'idCopyImage' | 'proofOfResidenceImage'>;

const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement> & { label: string }> = ({ label, id, ...props }) => (
    <div>
        <label htmlFor={id} className="block text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>
        <input id={id} {...props} className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-pink-500 focus:border-pink-500 sm:text-sm" />
    </div>
);

const Select: React.FC<React.SelectHTMLAttributes<HTMLSelectElement> & { label: string }> = ({ label, id, children, ...props }) => (
    <div>
        <label htmlFor={id} className="block text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>
        <select id={id} {...props} className="mt-1 block w-full pl-3 pr-10 py-2 text-base bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-pink-500 focus:border-pink-500 sm:text-sm rounded-md">
            {children}
        </select>
    </div>
);

const FormSection: React.FC<{ title: string, children: React.ReactNode }> = ({ title, children }) => (
    <div className="pt-6">
        <h4 className="text-md font-semibold text-gray-800 dark:text-gray-200 border-b pb-2 mb-4">{title}</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {children}
        </div>
    </div>
);

const CreateAgentModal: React.FC<CreateAgentModalProps> = ({ onClose }) => {
    const { user } = useAuth();
    const { showToast } = useToast();
    const [isLoading, setIsLoading] = useState(false);
    const [agentData, setAgentData] = useState<NewAgentData>({
        firstName: '',
        surname: '',
        nationalId: '',
        dateOfBirth: '',
        phone: '',
        email: '',
        address: '',
        region: 'Harare',
        startDate: new Date().toISOString().split('T')[0],
        position: 'Field Agent',
        agentCode: '', // Will be generated
    });
    const [idCopyImage, setIdCopyImage] = useState<string | null>(null);
    const [proofOfResidenceImage, setProofOfResidenceImage] = useState<string | null>(null);
    const [isCameraOpen, setIsCameraOpen] = useState<'idCopy' | 'proofOfResidence' | null>(null);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setAgentData({ ...agentData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || user.type !== 'admin') {
            showToast('You are not authorized to create an agent.', 'error');
            return;
        }
        setIsLoading(true);
        try {
            const newAgent = await firebaseService.createAgent(
                agentData,
                user.id,
                idCopyImage || undefined,
                proofOfResidenceImage || undefined
            );
            showToast(`Agent created with code ${newAgent.agentCode}. They must be activated and will be prompted to set a password on first login.`, 'success');
            onClose();
        } catch (error: any) {
            showToast(error.message || "Failed to create agent.", "error");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            <div className="fixed inset-0 bg-black bg-opacity-60 z-40 flex justify-center items-center p-4">
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl">
                    <form onSubmit={handleSubmit}>
                        <div className="p-6 max-h-[80vh] overflow-y-auto">
                            <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4">Create New Agent Account</h3>
                            
                            <FormSection title="Personal & Contact Info">
                                <Input label="First Name" name="firstName" value={agentData.firstName} onChange={handleChange} required />
                                <Input label="Surname" name="surname" value={agentData.surname} onChange={handleChange} required />
                                <Input label="National ID / Passport" name="nationalId" value={agentData.nationalId} onChange={handleChange} required />
                                <Input label="Date of Birth" name="dateOfBirth" type="date" value={agentData.dateOfBirth} onChange={handleChange} required />
                                <Input label="Phone Number" name="phone" type="tel" value={agentData.phone} onChange={handleChange} required />
                                <Input label="Email" name="email" type="email" value={agentData.email} onChange={handleChange} required />
                                <div className="md:col-span-2">
                                    <Input label="Address" name="address" value={agentData.address} onChange={handleChange} required />
                                </div>
                            </FormSection>

                            <FormSection title="Work Details">
                                <Select label="Region" name="region" value={agentData.region} onChange={handleChange} required>
                                    <option>Harare</option>
                                    <option>Bulawayo</option>
                                </Select>
                                <Select label="Position" name="position" value={agentData.position} onChange={handleChange} required>
                                    <option>Field Agent</option>
                                    <option>Senior Agent</option>
                                    <option>Team Lead</option>
                                </Select>
                                <Input label="Start Date" name="startDate" type="date" value={agentData.startDate} onChange={handleChange} required />
                            </FormSection>

                            <FormSection title="Document Uploads">
                                <div className="space-y-2">
                                    <Button type="button" variant="secondary" className="w-full" onClick={() => setIsCameraOpen('idCopy')}>Scan ID Copy</Button>
                                    {idCopyImage && <img src={idCopyImage} alt="ID Copy Preview" className="h-24 w-auto rounded border mt-2" />}
                                </div>
                                <div className="space-y-2">
                                    <Button type="button" variant="secondary" className="w-full" onClick={() => setIsCameraOpen('proofOfResidence')}>Scan Proof of Residence</Button>
                                    {proofOfResidenceImage && <img src={proofOfResidenceImage} alt="Proof of Residence Preview" className="h-24 w-auto rounded border mt-2" />}
                                </div>
                            </FormSection>
                        </div>
                        <div className="bg-gray-50 dark:bg-gray-700/50 px-6 py-3 flex justify-end space-x-2 rounded-b-lg">
                            <Button type="button" variant="secondary" onClick={onClose} disabled={isLoading}>Cancel</Button>
                            <Button type="submit" disabled={isLoading}>{isLoading ? 'Creating...' : 'Create Agent'}</Button>
                        </div>
                    </form>
                </div>
            </div>
            {isCameraOpen && (
                <CameraCaptureModal
                    onClose={() => setIsCameraOpen(null)}
                    onCapture={(imageDataUrl) => {
                        if (isCameraOpen === 'idCopy') setIdCopyImage(imageDataUrl);
                        if (isCameraOpen === 'proofOfResidence') setProofOfResidenceImage(imageDataUrl);
                        setIsCameraOpen(null);
                    }}
                />
            )}
        </>
    );
};

export default CreateAgentModal;
