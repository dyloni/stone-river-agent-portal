

import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useData } from '../../contexts/DataContext';
import { useTheme } from '../../contexts/ThemeContext';
import { RequestStatus, PolicyStatus, MakePaymentRequest, RequestType, AppRequest, EditCustomerDetailsRequest, AddDependentRequestType, FileClaimRequest } from '../../types';
import Card from '../../components/ui/Card';
import FAB from '../../components/ui/FAB';
import CreateAgentModal from '../../components/modals/CreateAgentModal';
import { getEffectivePolicyStatus } from '../../utils/statusHelpers';
import { isToday } from '../../utils/dateHelpers';

const StatCard: React.FC<{ title: string; value: number | string; color: string; onClick?: () => void }> = ({ title, value, color, onClick }) => (
    <Card className={`border-l-4 ${color} ${onClick ? 'cursor-pointer' : ''}`} onClick={onClick}>
        <p className="text-sm font-medium text-gray-500 truncate dark:text-gray-400">{title}</p>
        <p className="mt-1 text-3xl font-semibold text-gray-900 dark:text-white">{value}</p>
    </Card>
);

const CustomTooltip: React.FC<any> = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-white dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg">
                <p className="font-bold text-gray-800 dark:text-gray-200 mb-2">{label}</p>
                <div className="space-y-1">
                    <div className="flex items-center">
                         <span className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: payload[0].color }}></span>
                         <span className="text-sm text-gray-600 dark:text-gray-400">{`${payload[0].name}:`}&nbsp;</span>
                         <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">{`$${payload[0].value.toFixed(2)}`}</span>
                    </div>
                    <div className="flex items-center">
                         <span className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: payload[1].color }}></span>
                         <span className="text-sm text-gray-600 dark:text-gray-400">{`${payload[1].name}:`}&nbsp;</span>
                         <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">{payload[1].value}`}</span>
                    </div>
                </div>
            </div>
        );
    }
    return null;
};

const AdminDashboard: React.FC = () => {
    const { state } = useData();
    const { theme } = useTheme();
    const navigate = useNavigate();
    const { agents, customers, requests } = state;
    const [isCreateAgentModalOpen, setCreateAgentModalOpen] = useState(false);

    const overallAnalytics = useMemo(() => {
        const today = { sales: 0, premium: 0 };

        customers.forEach(customer => {
            const startDate = new Date(customer.policyStartDate);
            if (isToday(startDate)) {
                const initialPayment = requests.find(r => 
                    r.requestType === RequestType.MAKE_PAYMENT && 
                    'customerId' in r && r.customerId === customer.id && 
                    'paymentType' in r && r.paymentType === 'Initial'
                ) as MakePaymentRequest | undefined;
                
                today.sales += 1;
                today.premium += initialPayment?.paymentAmount || 0;
            }
        });
        
        const activePolicies = customers.filter(c => getEffectivePolicyStatus(c, requests) === PolicyStatus.ACTIVE).length;
        const pendingRequests = requests.filter(r => r.status === RequestStatus.PENDING).length;

        return { today, activePolicies, pendingRequests };
    }, [customers, requests]);


    const agentPerformance = useMemo(() => {
        return agents.map(agent => {
            const newPolicies = customers.filter(c => c.assignedAgentId === agent.id).length;
            const premiumsCollected = requests
                .filter((req): req is MakePaymentRequest =>
                    req.requestType === RequestType.MAKE_PAYMENT &&
                    req.agentId === agent.id &&
                    req.status === RequestStatus.APPROVED
                )
                .reduce((total, req) => total + req.paymentAmount, 0);

            return {
                id: agent.id,
                name: agent.firstName,
                fullName: `${agent.firstName} ${agent.surname}`,
                premiumsCollected,
                newPolicies,
            };
        }).sort((a, b) => b.premiumsCollected - a.premiumsCollected);
    }, [agents, customers, requests]);

    const recentActivities = useMemo(() => {
        return [...requests]
            .sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
            .slice(0, 7);
    }, [requests]);

    const getActivityMessage = (request: AppRequest): { icon: React.ReactNode, message: React.ReactNode } => {
        const agent = agents.find(a => a.id === request.agentId);
        const agentName = agent ? agent.firstName : 'An agent';
        let customerName = 'a customer';
        if ('customerId' in request) {
            const customer = customers.find(c => c.id === request.customerId);
            if(customer) customerName = `${customer.firstName} ${customer.surname}`;
        }

        switch (request.requestType) {
            case RequestType.MAKE_PAYMENT:
                return { 
                    icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-500" viewBox="0 0 20 20" fill="currentColor"><path d="M8.433 7.418c.158-.103.358-.168.577-.168h2c.22 0 .42.065.577.168l3.923 2.567c.18.117.29.314.29.532v.016c0 .218-.11.415-.29.532l-3.923 2.567a1.01 1.01 0 01-.577.168h-2c-.22 0-.42-.065-.577-.168L4.51 11.066a.998.998 0 01-.29-.532v-.016c0-.218.11-.415.29-.532l3.923-2.567z" /><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm0 2a10 10 0 100-20 10 10 0 000 20z" clipRule="evenodd" /></svg>,
                    message: <p><strong>{agentName}</strong> submitted a payment for <strong>{customerName}</strong>.</p>
                };
            case RequestType.ADD_DEPENDENT:
                return { 
                    icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-blue-500" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" /></svg>,
                    message: <p><strong>{agentName}</strong> requested to add a dependent to <strong>{customerName}</strong>'s policy.</p>
                };
             case RequestType.FILE_CLAIM:
                return {
                    icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-red-500" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM10 5a1 1 0 011 1v3a1 1 0 11-2 0V6a1 1 0 011-1zm1 5a1 1 0 10-2 0v2a1 1 0 102 0v-2z" clipRule="evenodd" /></svg>,
                    message: <p><strong>{agentName}</strong> filed a claim for a member on <strong>{customerName}</strong>'s policy.</p>
                };
            default:
                 return {
                    icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500" viewBox="0 0 20 20" fill="currentColor"><path d="M5 4a2 2 0 012-2h6a2 2 0 012 2v14l-5-2.5L5 18V4z" /></svg>,
                    message: <p><strong>{agentName}</strong> submitted a "{request.requestType}" request.</p>
                };
        }
    };
    
    const fabActions = [
        { label: 'Create Agent', icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" /></svg>, onClick: () => setCreateAgentModalOpen(true) },
    ];
    
    const barColor1 = theme === 'dark' ? '#ec4899' : '#db2777';
    const barColor2 = theme === 'dark' ? '#94a3b8' : '#64748b';
    const tickColor = theme === 'dark' ? '#9ca3af' : '#6b7280';
    const gridColor = theme === 'dark' ? '#374151' : '#e5e7eb';

    return (
        <div>
            <h2 className="text-3xl font-semibold text-gray-800 dark:text-gray-100">Admin Dashboard</h2>
            <p className="mt-1 text-gray-500 dark:text-gray-400">Live overview of the insurance portal.</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-6">
                <StatCard title="New Policies (Today)" value={overallAnalytics.today.sales} color="border-pink-500" />
                <StatCard title="Premiums (Today)" value={`$${overallAnalytics.today.premium.toFixed(2)}`} color="border-blue-500" />
                <StatCard title="Active Policies" value={overallAnalytics.activePolicies} color="border-green-500" onClick={() => navigate('/customers')}/>
                <StatCard title="Pending Requests" value={overallAnalytics.pendingRequests} color="border-yellow-500" onClick={() => navigate('/requests')} />
            </div>
            
             <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8">
                <div className="lg:col-span-2">
                    <Card title="Agent Performance Overview">
                        <div style={{ width: '100%', height: 400 }}>
                            <ResponsiveContainer>
                                <BarChart data={agentPerformance} margin={{ top: 5, right: 10, left: 0, bottom: 5 }} barGap={6}>
                                    <CartesianGrid stroke={gridColor} strokeDasharray="3 3" vertical={false} />
                                    <XAxis dataKey="name" stroke={tickColor} axisLine={false} tickLine={false} />
                                    <YAxis yAxisId="left" stroke={tickColor} axisLine={false} tickLine={false} tickFormatter={(value) => `$${value/1000}k`} />
                                    <YAxis yAxisId="right" orientation="right" stroke={tickColor} axisLine={false} tickLine={false} />
                                    <Tooltip content={<CustomTooltip />} cursor={{ fill: theme === 'dark' ? 'rgba(128, 128, 128, 0.1)' : 'rgba(200, 200, 200, 0.2)' }}/>
                                    <Legend wrapperStyle={{ paddingTop: '20px' }} />
                                    <Bar yAxisId="left" dataKey="premiumsCollected" fill={barColor1} name="Premiums Collected" radius={[4, 4, 0, 0]} />
                                    <Bar yAxisId="right" dataKey="newPolicies" fill={barColor2} name="New Policies" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </Card>
                </div>
                 <div className="lg:col-span-1">
                    <Card title="Recent System Activity">
                        <ul className="space-y-4">
                           {recentActivities.map(activity => {
                               const { icon, message } = getActivityMessage(activity);
                               return (
                                   <li key={activity.id} className="flex items-start gap-3">
                                       <div className="flex-shrink-0 pt-1">{icon}</div>
                                       <div className="text-sm text-gray-700 dark:text-gray-300">
                                            {message}
                                            <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{new Date(activity.createdAt).toLocaleString()}</p>
                                       </div>
                                   </li>
                               );
                           })}
                        </ul>
                    </Card>
                 </div>
            </div>

            <FAB actions={fabActions} />
            {isCreateAgentModalOpen && (
                <CreateAgentModal onClose={() => setCreateAgentModalOpen(false)} />
            )}
        </div>
    );
};

export default AdminDashboard;