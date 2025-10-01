
import React, { useState } from 'react';
import { Customer, Participant, RequestType, AddDependentRequestType, MedicalPackage } from '../../types';
import Button from '../ui/Button';
import { useData } from '../../contexts/DataContext';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';

interface AddDependentModalProps {
    customer: Customer;
    onClose: () => void;
}

const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement> & { label: string }> = ({ label, id, ...props }) => (
    <div className="flex-1 min-w-[48%]">
        <label htmlFor={id} className="block text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>
        <input id={id} {...props} className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-pink-500 focus:border-pink-500 sm:text-sm" />
    </div>
);

const Select: React.FC<React.SelectHTMLAttributes<HTMLSelectElement> & { label: string }> = ({ label, id, children, ...props }) => (
    <div className="flex-1 min-w-[48%]">
        <label htmlFor={id} className="block text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>
        <select id={id} {...props} className="mt-1 block w-full pl-3 pr-10 py-2 text-base bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-pink-500 focus:border-pink-500 sm:text-sm rounded-md">
            {children}
        </select>
    </div>
);


const AddDependentModal: React.FC<AddDependentModalProps> = ({ customer, onClose }) => {
    const { user } = useAuth();
    const { dispatchWithOffline } = useData();
    const { showToast } = useToast();
    {/* FIX: The state type for `dependent` was incorrect, requiring a `memberSuffix` which is generated later. Changed the type to omit `memberSuffix`. */}
    const [dependent, setDependent] = useState<Omit<Participant, 'id' | 'memberSuffix' | 'relationship'>>({
        firstName: '',
        surname: customer.surname,
        dateOfBirth: '',
        idNumber: '',
        gender: 'Male',
        branch: customer.branch,
        phone: '',
        phone2: '',
        email: '',
        streetAddress: '',
        town: '',
        postalAddress: '',
        // FIX: Added missing medicalPackage property to satisfy the Participant type.
        medicalPackage: MedicalPackage.NONE,
    });
    const [relationship, setRelationship] = useState<'Spouse' | 'Child' | 'Dependent'>('Child');

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setDependent(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || user.type !== 'agent') return;
        
        {/* FIX: The type for `dependentData` was incorrect. It should not include `memberSuffix`. */}
        const dependentData: Omit<Participant, 'id' | 'memberSuffix'> = {
            ...dependent,
            relationship,
        };

        const payload: Omit<AddDependentRequestType, 'id' | 'status' | 'createdAt' | 'adminNotes'> = {
            requestType: RequestType.ADD_DEPENDENT,
            agentId: user.id,
            customerId: customer.id,
            dependentData,
        };

        dispatchWithOffline({
            type: 'ADD_REQUEST',
            payload,
        });
        showToast('Request to add dependent submitted successfully!', 'success');
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-40 flex justify-center items-center p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl">
                <form onSubmit={handleSubmit}>
                    <div className="p-6 max-h-[80vh] overflow-y-auto">
                        <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">Add Participant for {`${customer.firstName} ${customer.surname}`}</h3>
                        <div className="flex flex-wrap gap-4">
                            <Input label="First Name" name="firstName" value={dependent.firstName} onChange={handleChange} required />
                            <Input label="Surname" name="surname" value={dependent.surname} onChange={handleChange} required />
                            <Select label="Relationship" value={relationship} onChange={(e) => setRelationship(e.target.value as any)} required>
                                <option value="Child">Child</option>
                                <option value="Spouse">Spouse</option>
                                <option value="Dependent">Dependent</option>
                            </Select>
                            <Input label="Date of Birth" name="dateOfBirth" type="date" value={dependent.dateOfBirth} onChange={handleChange} required />
                            <Input label="National ID Number" name="idNumber" value={dependent.idNumber} onChange={handleChange} />
                            <Select label="Gender" name="gender" value={dependent.gender} onChange={handleChange} required>
                                <option value="Male">Male</option>
                                <option value="Female">Female</option>
                            </Select>
                            <Input label="Branch" name="branch" value={dependent.branch} onChange={handleChange} />
                            <Input label="Contact Number 1" name="phone" value={dependent.phone} onChange={handleChange} />
                            <Input label="Contact Number 2 (Optional)" name="phone2" value={dependent.phone2} onChange={handleChange} />
                            <Input label="Email" name="email" type="email" value={dependent.email} onChange={handleChange} />
                            <Input label="Residential Address" name="streetAddress" value={dependent.streetAddress} onChange={handleChange} />
                            <Input label="Town" name="town" value={dependent.town} onChange={handleChange} />
                            <Input label="Postal Address" name="postalAddress" value={dependent.postalAddress} onChange={handleChange} />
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

export default AddDependentModal;
