// pages/admin/AdminCustomers.tsx
import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useData } from '../../contexts/DataContext';
import Card from '../../components/ui/Card';
import PolicyStatusBadge from '../../components/ui/PolicyStatusBadge';
import { getEffectivePolicyStatus } from '../../utils/statusHelpers';
import { Agent, Customer, FuneralPackage, MedicalPackage } from '../../types';
import Button from '../../components/ui/Button';
import ImportCustomersModal from '../../components/modals/ImportCustomersModal';

const AdminCustomers: React.FC = () => {
    const { state } = useData();
    const { customers, agents, requests } = state;
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState('');
    const [isImportModalOpen, setImportModalOpen] = useState(false);
    const [medicalFilter, setMedicalFilter] = useState<'All' | MedicalPackage>('All');
    const [funeralFilter, setFuneralFilter] = useState<'All' | FuneralPackage>('All');

    const agentsMap = useMemo(() => new Map<number, Agent>(agents.map(agent => [agent.id, agent])), [agents]);

    const filteredCustomers = useMemo(() => {
        let filtered = customers;

        if (searchTerm) {
            const lowercasedTerm = searchTerm.toLowerCase();
            filtered = filtered.filter(c => {
                const agent = agentsMap.get(c.assignedAgentId);
                return (
                    `${c.firstName} ${c.surname}`.toLowerCase().includes(lowercasedTerm) ||
                    c.policyNumber.toLowerCase().includes(lowercasedTerm) ||
                    (agent && `${agent.firstName} ${agent.surname}`.toLowerCase().includes(lowercasedTerm))
                );
            });
        }
        
        if (medicalFilter !== 'All') {
            filtered = filtered.filter(c => {
                // FIX: .find() now works correctly on the participants array.
                const self = c.participants.find(p => p.relationship === 'Self');
                return self?.medicalPackage === medicalFilter;
            });
        }
        
        if (funeralFilter !== 'All') {
            filtered = filtered.filter(c => c.funeralPackage === funeralFilter);
        }

        return filtered;
    }, [customers, searchTerm, agentsMap, medicalFilter, funeralFilter]);

    return (
        <div>
            <div className="flex flex-col md:flex-row justify-between md:items-center mb-6 gap-4">
                <h2 className="text-3xl font-extrabold text-gray-800 dark:text-gray-100">All Customers</h2>
                <div className="flex flex-col md:flex-row gap-2 items-center">
                    <select
                        value={funeralFilter}
                        onChange={(e) => setFuneralFilter(e.target.value as any)}
                        className="w-full md:w-auto px-4 py-3 text-sm text-gray-900 bg-gray-50 dark:bg-gray-700 dark:text-gray-200 border-2 border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
                    >
                        <option value="All">All Policy Types</option>
                        {Object.values(FuneralPackage).map(pkg => <option key={pkg} value={pkg}>{pkg}</option>)}
                    </select>
                    <select
                        value={medicalFilter}
                        onChange={(e) => setMedicalFilter(e.target.value as any)}
                        className="w-full md:w-auto px-4 py-3 text-sm text-gray-900 bg-gray-50 dark:bg-gray-700 dark:text-gray-200 border-2 border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
                    >
                        <option value="All">All Medical Types</option>
                        {Object.values(MedicalPackage).map(pkg => <option key={pkg} value={pkg}>{pkg}</option>)}
                    </select>
                    <input
                        type="text"
                        placeholder="Search by name, policy, or agent..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full md:w-auto px-4 py-3 text-gray-900 bg-gray-50 dark:bg-gray-700 dark:text-gray-200 border-2 border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
                    />
                    <Button onClick={() => setImportModalOpen(true)} className="w-full md:w-auto">Import</Button>
                </div>
            </div>
            
            <Card className="p-0 sm:p-0">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead className="bg-gray-50 dark:bg-gray-700/50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">Customer</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">Policy Number</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">Assigned Agent</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">Start Date</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                            {filteredCustomers.length > 0 ? filteredCustomers.map(customer => {
                                const agent = agentsMap.get(customer.assignedAgentId);
                                return (
                                <tr key={customer.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer" onClick={() => navigate(`/customers/${customer.id}`)}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-200">{`${customer.firstName} ${customer.surname}`}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{customer.policyNumber}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{agent ? `${agent.firstName} ${agent.surname}` : 'N/A'}</td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <PolicyStatusBadge status={getEffectivePolicyStatus(customer, requests)} />
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{new Date(customer.policyStartDate).toLocaleDateString()}</td>
                                </tr>
                            )}) : (
                                <tr>
                                    <td colSpan={5} className="px-6 py-10 text-center text-gray-500 dark:text-gray-400">No customers found.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>

            {isImportModalOpen && <ImportCustomersModal onClose={() => setImportModalOpen(false)} />}
        </div>
    );
};

export default AdminCustomers;
