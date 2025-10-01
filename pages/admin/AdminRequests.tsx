import React, { useState, useMemo } from 'react';
import { useData } from '../../contexts/DataContext';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import { AppRequest, RequestStatus } from '../../types';
import ViewRequestModal from '../../components/modals/ViewRequestModal';
import * as firebaseService from '../../utils/firebaseService';

const AdminRequests: React.FC = () => {
    const { state } = useData();
    const { requests, customers, agents } = state;
    const [selectedRequest, setSelectedRequest] = useState<AppRequest | null>(null);
    const [statusFilter, setStatusFilter] = useState<RequestStatus | 'All'>('All');

    const sortedRequests = useMemo(() => {
        return [...requests].sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }, [requests]);

    const filteredRequests = useMemo(() => {
        if (statusFilter === 'All') {
            return sortedRequests;
        }
        return sortedRequests.filter(r => r.status === statusFilter);
    }, [sortedRequests, statusFilter]);

    const getIdentifier = (req: AppRequest) => {
        if ('customerId' in req && req.customerId) {
            const customer = customers.find(c => c.id === req.customerId);
            return customer ? `${customer.firstName} ${customer.surname}` : `Customer ID: ${req.customerId}`;
        }
        return 'N/A';
    };

    const getAgentName = (agentId: number) => {
        const agent = agents.find(a => a.id === agentId);
        return agent ? `${agent.firstName} ${agent.surname}` : `ID: ${agentId}`;
    };

    const handleUpdateRequest = async (requestId: string, newStatus: RequestStatus, adminNotes?: string) => {
        await firebaseService.updateRequest(requestId, newStatus, adminNotes || '');
        setSelectedRequest(null);
    };

    return (
        <div>
            <div className="flex flex-col md:flex-row justify-between md:items-center mb-6 space-y-4 md:space-y-0">
                <h2 className="text-3xl font-extrabold text-gray-800 dark:text-gray-100">Manage Requests</h2>
                <div className="flex items-center gap-2 p-1 bg-gray-200 dark:bg-gray-700 rounded-lg">
                    {(['All', ...Object.values(RequestStatus)]).map(status => (
                        <button 
                            key={status}
                            onClick={() => setStatusFilter(status as RequestStatus | 'All')}
                            className={`px-4 py-2 text-sm font-semibold rounded-md transition-colors ${statusFilter === status ? 'bg-white text-pink-600 shadow' : 'text-gray-600 hover:bg-gray-300'}`}
                        >
                            {status}
                        </button>
                    ))}
                </div>
            </div>
            
            <Card className="p-0 sm:p-0">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead className="bg-gray-50 dark:bg-gray-700/50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">Customer/Subject</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">Agent</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">Type</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">Date</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">Status</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                            {filteredRequests.length > 0 ? filteredRequests.map(request => (
                                <tr key={request.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer" onClick={() => setSelectedRequest(request)}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-200">{getIdentifier(request)}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{getAgentName(request.agentId)}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{request.requestType}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{new Date(request.createdAt).toLocaleDateString()}</td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <Badge status={request.status} />
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan={5} className="px-6 py-10 text-center text-gray-500 dark:text-gray-400">No requests found for this filter.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>

            {selectedRequest && (
                <ViewRequestModal 
                    request={selectedRequest} 
                    onClose={() => setSelectedRequest(null)}
                    isAdmin={true}
                    // FIX: This now correctly matches the expected signature in ViewRequestModal.
                    onUpdateRequest={handleUpdateRequest}
                />
            )}
        </div>
    );
};

export default AdminRequests;
