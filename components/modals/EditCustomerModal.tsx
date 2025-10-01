import React, { useState } from 'react';
import { Customer, RequestType, EditCustomerDetailsRequest } from '../../types';
import Button from '../ui/Button';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import * as firebaseService from '../../utils/firebaseService';

interface EditCustomerModalProps {
    customer: Customer;
    onClose: () => void;
}

type EditableFields = Pick<Customer, 'branch' | 'phone' | 'phone2' | 'email' | 'streetAddress' | 'town' | 'postalAddress'>;

const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement> & { label: string }> = ({ label, id, ...props }) => (
    <div className="flex-1 min-w-[48%]">
        <label htmlFor={id} className="block text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>
        <input id={id} {...props} className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-pink-500 focus:border-pink-500 sm:text-sm" />
    </div>
);

const EditCustomerModal: React.FC<EditCustomerModalProps> = ({ customer, onClose }) => {
    const { user } = useAuth();
    const { showToast } = useToast();
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState<EditableFields>({
        branch: customer.branch,
        phone: customer.phone,
        phone2: customer.phone2 || '',
        email: customer.email,
        streetAddress: customer.streetAddress,
        town: customer.town,
        postalAddress: customer.postalAddress,
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || user.type !== 'agent') return;

        const oldValues: Partial<Customer> = {};
        const newValues: Partial<Customer> = {};

        (Object.keys(formData) as Array<keyof EditableFields>).forEach(key => {
            const originalValue = customer[key] || '';
            if (formData[key] !== originalValue) {
                oldValues[key] = originalValue;
                newValues[key] = formData[key];
            }
        });

        if (Object.keys(newValues).length === 0) {
            showToast('No changes were made.', 'info');
            return;
        }

        const payload = {
            requestType: RequestType.EDIT_CUSTOMER_DETAILS,
            agentId: user.id,
            customerId: customer.id,
            oldValues,
            newValues,
        };

        setIsLoading(true);
        try {
            await firebaseService.addRequest(payload);
            showToast('Request to edit details submitted successfully!', 'success');
            onClose();
        } catch(error: any) {
            showToast(error.message || 'Failed to submit request.', 'error');
        } finally {
            setIsLoading(false);
        }
    };


    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-40 flex justify-center items-center p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl">
                <form onSubmit={handleSubmit}>
                    <div className="p-6 max-h-[80vh] overflow-y-auto">
                        <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">Edit Details for {`${customer.firstName} ${customer.surname}`}</h3>
                        <div className="flex flex-wrap gap-4">
                            <Input label="Branch" name="branch" value={formData.branch} onChange={handleChange} required />
                            <Input label="Email Address" name="email" type="email" value={formData.email} onChange={handleChange} required />
                            <Input label="Contact Number 1" name="phone" value={formData.phone} onChange={handleChange} required />
                            <Input label="Contact Number 2 (Optional)" name="phone2" value={formData.phone2} onChange={handleChange} />
                            <Input label="Residential Address" name="streetAddress" value={formData.streetAddress} onChange={handleChange} required />
                            <Input label="Town/City" name="town" value={formData.town} onChange={handleChange} required />
                            <Input label="Postal Address" name="postalAddress" value={formData.postalAddress} onChange={handleChange} />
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

export default EditCustomerModal;