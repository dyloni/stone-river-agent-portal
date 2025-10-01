

import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { useAuth } from '../../contexts/AuthContext';
import { useData } from '../../contexts/DataContext';
import { useTheme } from '../../contexts/ThemeContext';
import { PolicyStatus } from '../../types';
import Card from '../../components/ui/Card';
import FAB from '../../components/ui/FAB';
import { getEffectivePolicyStatus } from '../../utils/statusHelpers';
import { isToday, isThisWeek, isThisMonth } from '../../utils/dateHelpers';
import { calculatePremium } from '../../utils/policyHelpers';

const StatCard: React.FC<{ title: string; value: number | string; color: string }> = ({ title, value, color }) => (
    <Card className={`border-l-4 ${color}`}>
        <p className="text-sm font-medium text-gray-500 truncate dark:text-gray-400">{title}</p>
        <p className="mt-1 text-3xl font-semibold text-gray-900 dark:text-white">{value}</p>
    </Card>
);

const CustomTooltip: React.FC<any> = ({ active, payload }) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-white dark:bg-gray-800 p-2 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg">
                <p className="label text-gray-800 dark:text-gray-200">{`${payload[0].name} : ${payload[0].value}`}</p>
            </div>
        );
    }
    return null;
};


const AgentDashboard: React.FC = () => {
    const { user } = useAuth();
    const { state } = useData();
    const { theme } = useTheme();
    const navigate = useNavigate();
    const { customers, requests } = state;

    const myCustomers = useMemo(() => customers.filter(c => c.assignedAgentId === user?.id), [customers, user?.id]);
    const userName = user ? `${user.firstName} ${user.surname}` : '';

    const agentAnalytics = useMemo(() => {
        const today = { sales: 0, premium: 0 };
        const week = { sales: 0, premium: 0 };
        const month = { sales: 0, premium: 0 };

        const recentPolicies = [...myCustomers]
            .sort((a, b) => new Date(b.policyStartDate).getTime() - new Date(a.policyStartDate).getTime())
            .slice(0, 5);
        
        myCustomers.forEach(customer => {
            const startDate = new Date(customer.policyStartDate);
            // In a real app, we'd store the initial premium. For simulation, we find the first payment.
            const initialPayment = requests.find(r => 'customerId' in r && r.customerId === customer.id && r.requestType === 'Make Payment' && r.status === 'Approved');
            const customerPremium = initialPayment && 'paymentAmount' in initialPayment ? initialPayment.paymentAmount : 0;

            if (isToday(startDate)) {
                today.sales += 1;
                today.premium += customerPremium;
            }
            if (isThisWeek(startDate)) {
                week.sales += 1;
            }
            if (isThisMonth(startDate)) {
                month.sales += 1;
            }
        });

        return { today, week, month, recentPolicies };
    }, [myCustomers, requests]);

    const policyStatusData = useMemo(() => {
        const statuses = {
            [PolicyStatus.ACTIVE]: 0,
            [PolicyStatus.OVERDUE]: 0,
            [PolicyStatus.INACTIVE]: 0,
            [PolicyStatus.CANCELLED]: 0,
        };
        myCustomers.forEach(c => {
            const status = getEffectivePolicyStatus(c, requests);
            statuses[status]++;
        });
        return Object.entries(statuses)
            .map(([name, value]) => ({ name, value }))
            .filter(item => item.value > 0);
    }, [myCustomers, requests]);

    const themedColors = {
        [PolicyStatus.ACTIVE]: theme === 'dark' ? '#4ade80' : '#22c55e',
        [PolicyStatus.OVERDUE]: theme === 'dark' ? '#facc15' : '#eab308',
        [PolicyStatus.INACTIVE]: theme === 'dark' ? '#94a3b8' : '#64748b',
        [PolicyStatus.CANCELLED]: theme === 'dark' ? '#fb7185' : '#f43f5e',
    };
    
    const fabActions = [
        { label: 'New Policy', icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>, onClick: () => navigate('/new-policy') },
        { label: 'Make Payment', icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" /></svg>, onClick: () => navigate('/payment') }
    ];

    return (
        <div>
            <h2 className="text-3xl font-semibold text-gray-800 dark:text-gray-100">Agent Dashboard</h2>
            <p className="mt-1 text-gray-500 dark:text-gray-400">Welcome back, {userName}!</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-6">
                <StatCard title="Today's Sales" value={agentAnalytics.today.sales} color="border-pink-500" />
                <StatCard title="Today's Premium" value={`$${agentAnalytics.today.premium.toFixed(2)}`} color="border-pink-500" />
                <StatCard title="This Week's Sales" value={agentAnalytics.week.sales} color="border-blue-500" />
                <StatCard title="This Month's Sales" value={agentAnalytics.month.sales} color="border-green-500" />
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 mt-8">
                <div className="lg:col-span-2">
                    <Card title="Recent Policies">
                         {agentAnalytics.recentPolicies.length > 0 ? (
                            <ul className="space-y-3">
                                {agentAnalytics.recentPolicies.map(customer => (
                                    <li 
                                        key={customer.id} 
                                        className="flex justify-between items-center p-3 -m-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-pointer"
                                        onClick={() => navigate(`/customers/${customer.id}`)}
                                    >
                                        <div>
                                            <p className="font-semibold text-gray-800 dark:text-gray-200">{customer.firstName} {customer.surname}</p>
                                            <p className="text-xs text-gray-500 dark:text-gray-400">Policy #{customer.policyNumber}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">{new Date(customer.policyStartDate).toLocaleDateString()}</p>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-center text-gray-500 dark:text-gray-400 py-4">No policies created yet.</p>
                        )}
                    </Card>
                </div>
                <div className="lg:col-span-3">
                    <Card title="Customer Portfolio Overview">
                        <div style={{ width: '100%', height: 300 }}>
                            <ResponsiveContainer>
                                <PieChart>
                                    <Pie
                                        data={policyStatusData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={70}
                                        outerRadius={100}
                                        fill="#8884d8"
                                        dataKey="value"
                                        nameKey="name"
                                        paddingAngle={5}
                                    >
                                        {policyStatusData.map((entry) => (
                                            <Cell key={`cell-${entry.name}`} fill={themedColors[entry.name as PolicyStatus]} stroke="none" />
                                        ))}
                                    </Pie>
                                    <Tooltip content={<CustomTooltip />} />
                                    <Legend iconType="circle" />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </Card>
                </div>
            </div>
            <FAB actions={fabActions} />
        </div>
    );
};

export default AgentDashboard;