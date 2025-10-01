import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useData } from '../../contexts/DataContext';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import CreateAgentModal from '../../components/modals/CreateAgentModal';
import AgentStatusBadge from '../../components/ui/AgentStatusBadge';
import { Agent } from '../../types';
import * as firebaseService from '../../utils/firebaseService';
import { useToast } from '../../contexts/ToastContext';

const AdminAgents: React.FC = () => {
    const { state } = useData();
    const { showToast } = useToast();
    const { agents, customers } = state;
    const navigate = useNavigate();
    const [isCreateModalOpen, setCreateModalOpen] = useState(false);

    const handleToggleStatus = async (agentId: number, currentStatus: 'active' | 'inactive') => {
        const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
        if (window.confirm(`Are you sure you want to ${newStatus === 'active' ? 'activate' : 'deactivate'} this agent?`)) {
            // FIX: Replaced non-existent dispatchWithOffline with a direct call to firebaseService.
            try {
                await firebaseService.updateAgentStatus(agentId, newStatus);
                showToast(`Agent status updated to ${newStatus}.`, 'success');
            } catch (error: any) {
                showToast(error.message || 'Failed to update agent status.', 'error');
            }
        }
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-3xl font-extrabold text-gray-800">Manage Agents</h2>
                <Button onClick={() => setCreateModalOpen(true)}>Create New Agent</Button>
            </div>
            
            <Card className="p-0 sm:p-0">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Name</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Agent Code</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Region</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Customers</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {agents.map(agent => (
                                <tr key={agent.id} className="hover:bg-gray-50 cursor-pointer" onClick={() => navigate(`/agents/${agent.id}`)}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{`${agent.firstName} ${agent.surname}`}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{agent.agentCode}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">{agent.region}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        <AgentStatusBadge status={agent.status} />
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{customers.filter(c => c.assignedAgentId === agent.id).length}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        <Button 
                                            variant="secondary" 
                                            className="!text-xs !py-1 !px-2"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleToggleStatus(agent.id, agent.status);
                                            }}
                                        >
                                            {agent.status === 'active' ? 'Deactivate' : 'Activate'}
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>

            {isCreateModalOpen && (
                <CreateAgentModal onClose={() => setCreateModalOpen(false)} />
            )}
        </div>
    );
};

export default AdminAgents;
