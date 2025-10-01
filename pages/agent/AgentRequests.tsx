import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useData } from '../../contexts/DataContext';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
// FIX: Imported the AppRequest union type.
import { AppRequest } from '../../types';
import ViewRequestModal from '../../components/modals/ViewRequestModal';

const AgentRequests: React.FC = () => {
    const { user } = useAuth();
    const { state } = useData();
    const { requests, customers } = state;
    const [selectedRequest, setSelectedRequest] = useState<AppRequest | null>(null);

    const myRequests = requests.filter(r => r.agentId === user?.id).sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    const getCustomerName = (req: AppRequest) => {
        if ('customerId' in req && req.customerId) {
            // FIX: Correctly construct the customer's full name.
            const customer = customers.find(c => c.id === req.customerId);
            return customer ? `${customer.firstName} ${customer.surname}` : 'N/A';
        }
        return 'New Customer';
    }
    
    return (
        <div>
            <h2 className="text-3xl font-extrabold text-gray-800 mb-6">My Requests</h2>

             {/* Mobile Card View */}
            <div className="md:hidden space-y-4">
                 {myRequests.length > 0 ? myRequests.map(request => (
                    <Card key={request.id} className="p-0" onClick={() => setSelectedRequest(request)}>
                        <div className="p-4">
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className="font-bold text-lg text-gray-900">{request.requestType}</p>
                                    <p className="text-sm text-gray-600">ID: {request.id}</p>
                                </div>
                                <Badge status={request.status} />
                            </div>
                            <div className="text-sm text-gray-600 mt-2">
                                <p><strong>Customer:</strong> {getCustomerName(request)}</p>
                                <p><strong>Date:</strong> {new Date(request.createdAt).toLocaleDateString()}</p>
                            </div>
                        </div>
                    </Card>
                )) : (
                    <Card><p className="text-center text-gray-500 py-8">No requests found.</p></Card>
                )}
            </div>
            
            {/* Desktop Table View */}
            <div className="hidden md:block">
                 <Card className="p-0 sm:p-0">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Request ID</th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Customer</th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Type</th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Date</th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {myRequests.length > 0 ? myRequests.map(request => (
                                    <tr key={request.id} className="hover:bg-gray-50 cursor-pointer" onClick={() => setSelectedRequest(request)}>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{request.id}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{getCustomerName(request)}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{request.requestType}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(request.createdAt).toLocaleDateString()}</td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <Badge status={request.status} />
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-10 text-center text-gray-500">No requests found.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </Card>
            </div>

            {selectedRequest && (
                <ViewRequestModal request={selectedRequest} onClose={() => setSelectedRequest(null)} />
            )}
        </div>
    );
};

export default AgentRequests;
