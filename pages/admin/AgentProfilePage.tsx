import React, { useState, useMemo, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useData } from '../../contexts/DataContext';
import { useToast } from '../../contexts/ToastContext';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import PolicyStatusBadge from '../../components/ui/PolicyStatusBadge';
import Badge from '../../components/ui/Badge';
import { getEffectivePolicyStatus } from '../../utils/statusHelpers';
import { MakePaymentRequest, RequestType, Agent, PolicyStatus } from '../../types';
import AgentStatusBadge from '../../components/ui/AgentStatusBadge';
import EditAgentModal from '../../components/modals/EditAgentModal';
import ReassignCustomersModal from '../../components/modals/ReassignCustomersModal';


const DetailItem: React.FC<{ label: string, value: string | React.ReactNode }> = ({ label, value }) => (
    <div className="py-2 sm:grid sm:grid-cols-3 sm:gap-4">
        <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">{label}</dt>
        <dd className="mt-1 text-base font-semibold text-gray-900 dark:text-gray-200 sm:mt-0 sm:col-span-2">{value}</dd>
    </div>
);


const AgentProfilePage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const { state, dispatchWithOffline } = useData();
    const { showToast } = useToast();
    const navigate = useNavigate();

    const [isEditModalOpen, setEditModalOpen] = useState(false);
    const [isReassignModalOpen, setReassignModalOpen] = useState(false);

    const agent = useMemo(() => state.agents.find(a => a.id === Number(id)), [state.agents, id]);

    const assigningAdmin = useMemo(() => {
        if (!agent) return null;
        return state.admins.find(admin => admin.id === agent.assigningAdminId);
    }, [state.admins, agent]);

    const assignedCustomers = useMemo(() => {
        if (!agent) return [];
        return state.customers.filter(c => c.assignedAgentId === agent.id);
    }, [state.customers, agent]);
    
    const agentRequests = useMemo(() => {
        if (!agent) return [];
        return state.requests
            .filter(r => r.agentId === agent.id)
            .sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }, [state.requests, agent]);

    const performanceMetrics = useMemo(() => {
        const activePoliciesCount = assignedCustomers.filter(c => getEffectivePolicyStatus(c, state.requests) === PolicyStatus.ACTIVE).length;
        
        const totalPremiumsCollected = agentRequests
            .filter((req): req is MakePaymentRequest => req.requestType === RequestType.MAKE_PAYMENT && req.status === 'Approved')
            .reduce((sum, req) => sum + req.paymentAmount, 0);

        const lastActivityDate = agentRequests.length > 0 ? new Date(agentRequests[0].createdAt).toLocaleDateString() : 'N/A';
        
        return {
            activePoliciesCount,
            totalPremiumsCollected,
            lastActivityDate
        };
    }, [assignedCustomers, agentRequests, state.requests]);

    const handleMessageAgent = useCallback(() => {
        if (!agent) return;
        navigate('/messages', { state: { agentId: agent.id } });
    }, [navigate, agent]);

    const handleToggleStatus = useCallback(() => {
        if (!agent) return;
        const newStatus = agent.status === 'active' ? 'inactive' : 'active';
        if (window.confirm(`Are you sure you want to ${newStatus === 'active' ? 'activate' : 'deactivate'} this agent?`)) {
            dispatchWithOffline({
                type: 'UPDATE_AGENT_STATUS',
                payload: { agentId: agent.id, status: newStatus }
            });
        }
    }, [dispatchWithOffline, agent]);

    const handleResetPassword = useCallback(() => {
        if (!agent) return;
        showToast(`Password has been reset for ${agent.firstName}. (Simulation)`, 'success');
    }, [showToast, agent]);

    if (!agent) {
        return (
            <div className="text-center">
                <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-100">Agent not found</h2>
                <Button onClick={() => navigate(-1)} className="mt-4">Go Back</Button>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-start">
                <div>
                    <h2 className="text-3xl font-semibold text-gray-800 dark:text-gray-100">{`${agent.firstName} ${agent.surname}`}</h2>
                    <p className="mt-1 text-gray-500 dark:text-gray-400">{agent.position}</p>
                </div>
                 <Button onClick={handleMessageAgent}>Message Agent</Button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                     <Card title="Agent Details">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                            <DetailItem label="Agent Code" value={agent.agentCode} />
                            <DetailItem label="Status" value={<AgentStatusBadge status={agent.status} />} />
                            <DetailItem label="Email" value={agent.email} />
                            <DetailItem label="Phone" value={agent.phone} />
                            <DetailItem label="Address" value={agent.address} />
                            <DetailItem label="Region" value={agent.region} />
                            <DetailItem label="National ID" value={agent.nationalId} />
                            <DetailItem label="Date of Birth" value={new Date(agent.dateOfBirth).toLocaleDateString()} />
                            <DetailItem label="Start Date" value={new Date(agent.startDate).toLocaleDateString()} />
                            <DetailItem label="Assigned By" value={assigningAdmin ? `${assigningAdmin.firstName} ${assigningAdmin.surname}` : `Admin ID: ${agent.assigningAdminId}`} />
                        </div>
                    </Card>

                    <Card title="Performance Snapshot">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg text-center">
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Active Policies</p>
                                <p className="mt-1 text-3xl font-bold text-pink-600 dark:text-pink-400">{performanceMetrics.activePoliciesCount}</p>
                            </div>
                             <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg text-center">
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Premiums Collected</p>
                                <p className="mt-1 text-3xl font-bold text-pink-600 dark:text-pink-400">${performanceMetrics.totalPremiumsCollected.toFixed(2)}</p>
                            </div>
                             <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg text-center">
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Last Activity</p>
                                <p className="mt-1 text-3xl font-bold text-pink-600 dark:text-pink-400">{performanceMetrics.lastActivityDate}</p>
                            </div>
                        </div>
                    </Card>

                    <Card title="Assigned Customers">
                        {assignedCustomers.length > 0 ? (
                            <ul className="divide-y divide-gray-200 dark:divide-gray-700">
                                {assignedCustomers.map(customer => (
                                    <li key={customer.id} className="py-3 flex justify-between items-center cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50 px-2" onClick={() => navigate(`/customers/${customer.id}`)}>
                                        <span className="text-sm font-medium text-gray-900 dark:text-gray-200">{`${customer.firstName} ${customer.surname}`}</span>
                                        <PolicyStatusBadge status={getEffectivePolicyStatus(customer, state.requests)} />
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-center text-gray-500 dark:text-gray-400">No customers assigned.</p>
                        )}
                    </Card>
                </div>
                <div className="space-y-8">
                    <Card title="Admin Actions" className="bg-pink-50 dark:bg-pink-900/30 border border-pink-200 dark:border-pink-800">
                        <div className="flex flex-col space-y-3">
                            <Button onClick={() => setEditModalOpen(true)}>Edit Details</Button>
                            <Button onClick={handleToggleStatus} variant={agent.status === 'active' ? 'danger' : 'primary'}>
                                {agent.status === 'active' ? 'Deactivate Agent' : 'Activate Agent'}
                            </Button>
                            <Button onClick={() => setReassignModalOpen(true)} variant="secondary">Reassign Customers</Button>
                            <Button onClick={handleResetPassword} variant="secondary">Reset Password</Button>
                        </div>
                    </Card>
                    <Card title="Attached Documents">
                        <div className="space-y-4">
                            <div>
                                <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400">ID Copy</h4>
                                {agent.idCopyImage ? <img src={agent.idCopyImage} alt="ID Copy" className="mt-2 rounded-lg border dark:border-gray-600 w-full" /> : <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Not provided.</p>}
                            </div>
                            <div>
                                <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400">Proof of Residence</h4>
                                {agent.proofOfResidenceImage ? <img src={agent.proofOfResidenceImage} alt="Proof of Residence" className="mt-2 rounded-lg border dark:border-gray-600 w-full" /> : <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Not provided.</p>}
                            </div>
                        </div>
                    </Card>
                </div>
            </div>

            {isEditModalOpen && (
                <EditAgentModal agent={agent} onClose={() => setEditModalOpen(false)} />
            )}
            {isReassignModalOpen && (
                <ReassignCustomersModal agent={agent} onClose={() => setReassignModalOpen(false)} />
            )}
        </div>
    );
};

export default AgentProfilePage;