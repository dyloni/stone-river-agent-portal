import React, { useState } from 'react';
import { useToast } from '../../contexts/ToastContext';
import Button from '../ui/Button';
import { Agent } from '../../types';
import * as firebaseService from '../../utils/firebaseService';

interface EditAgentModalProps {
    agent: Agent;
    onClose: () => void;
}

type EditableAgentData = Pick<Agent, 'firstName' | 'surname' | 'region' | 'email' | 'phone' | 'address' | 'dateOfBirth' | 'nationalId' | 'startDate' | 'position'>;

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

const EditAgentModal: React.FC<EditAgentModalProps> = ({ agent, onClose }) => {
    const { showToast } = useToast();
    const [isLoading, setIsLoading] = useState(false);
    const [agentData, setAgentData] = useState<EditableAgentData>({
        firstName: agent.firstName,
        surname: agent.surname,
        region: agent.region,
        email: agent.email,
        phone: agent.phone,
        address: agent.address,
        dateOfBirth: agent.dateOfBirth,
        nationalId: agent.nationalId,
        startDate: agent.startDate,
        position: agent.position,
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setAgentData({ ...agentData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            await firebaseService.updateAgentDetails(agent.id, agentData);
            showToast('Agent details updated successfully.', 'success');
            onClose();
        } catch(error: any) {
            showToast(error.message || 'Failed to update agent details.', 'error');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-40 flex justify-center items-center p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-lg">
                <form onSubmit={handleSubmit}>
                    <div className="p-6 max-h-[80vh] overflow-y-auto">
                        <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">Edit Agent Details</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Input label="First Name" name="firstName" value={agentData.firstName} onChange={handleChange} required />
                            <Input label="Surname" name="surname" value={agentData.surname} onChange={handleChange} required />
                            <Input label="Email" name="email" type="email" value={agentData.email} onChange={handleChange} required />
                            <Input label="Phone Number" name="phone" type="tel" value={agentData.phone} onChange={handleChange} required />
                            <Input label="Date of Birth" name="dateOfBirth" type="date" value={agentData.dateOfBirth} onChange={handleChange} required />
                            <Input label="National ID" name="nationalId" value={agentData.nationalId} onChange={handleChange} required />
                             <div className="md:col-span-2">
                                <Input label="Address" name="address" value={agentData.address} onChange={handleChange} required />
                            </div>
                            <Input label="Region" name="region" value={agentData.region} onChange={handleChange} required />
                             <Select label="Position" name="position" value={agentData.position} onChange={handleChange} required>
                                <option>Field Agent</option>
                                <option>Senior Agent</option>
                                <option>Team Lead</option>
                            </Select>
                            <Input label="Start Date" name="startDate" type="date" value={agentData.startDate} onChange={handleChange} required />
                        </div>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-700/50 px-6 py-3 flex justify-end space-x-2 rounded-b-lg">
                        <Button type="button" variant="secondary" onClick={onClose} disabled={isLoading}>Cancel</Button>
                        <Button type="submit" disabled={isLoading}>{isLoading ? 'Saving...' : 'Save Changes'}</Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EditAgentModal;