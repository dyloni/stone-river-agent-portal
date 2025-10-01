import React, { useState, useMemo, useCallback } from 'react';
import { useData } from '../../contexts/DataContext';
import { useToast } from '../../contexts/ToastContext';
import Button from '../ui/Button';
import { Agent } from '../../types';
import * as firebaseService from '../../utils/firebaseService';

interface ReassignCustomersModalProps {
    agent: Agent;
    onClose: () => void;
}

const ReassignCustomersModal: React.FC<ReassignCustomersModalProps> = ({ agent, onClose }) => {
    const { state } = useData();
    const { showToast } = useToast();
    const [isLoading, setIsLoading] = useState(false);
    
    const otherAgents = useMemo(() => {
        return state.agents.filter(a => a.id !== agent.id && a.status === 'active');
    }, [state.agents, agent.id]);
    
    const [selectedAgentId, setSelectedAgentId] = useState<number | ''>(otherAgents[0]?.id || '');

    const handleSubmit = useCallback(async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedAgentId) {
            showToast('Please select an agent to reassign customers to.', 'error');
            return;
        }

        const toAgent = state.agents.find(a => a.id === Number(selectedAgentId));
        if (!toAgent) {
            showToast("An error occurred. Could not find the selected agent.", "error");
            return;
        }

        if (window.confirm(`Are you sure you want to reassign all of ${agent.firstName}'s customers to ${toAgent.firstName} ${toAgent.surname}? This action cannot be undone.`)) {
            setIsLoading(true);
            try {
                await firebaseService.reassignCustomers(agent.id, Number(selectedAgentId));
                showToast('Customers have been successfully reassigned.', 'success');
                onClose();
            } catch (error: any) {
                showToast(error.message || 'Failed to reassign customers.', 'error');
            } finally {
                setIsLoading(false);
            }
        }
    }, [selectedAgentId, state.agents, agent, showToast, onClose]);

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-40 flex justify-center items-center p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-md">
                <form onSubmit={handleSubmit}>
                    <div className="p-6">
                        <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">Reassign Customers</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">Reassign all customers from <strong>{`${agent.firstName} ${agent.surname}`}</strong> to another agent.</p>
                        
                        {otherAgents.length > 0 ? (
                            <div>
                                <label htmlFor="agent-select" className="block text-sm font-medium text-gray-700 dark:text-gray-300">New Agent</label>
                                <select
                                    id="agent-select"
                                    value={selectedAgentId}
                                    onChange={(e) => setSelectedAgentId(Number(e.target.value))}
                                    className="mt-1 block w-full pl-3 pr-10 py-2 text-base bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                                    required
                                >
                                    {otherAgents.map(a => (
                                        <option key={a.id} value={a.id}>{`${a.firstName} ${a.surname}`}</option>
                                    ))}
                                </select>
                            </div>
                        ) : (
                            <p className="text-center text-red-600 bg-red-50 dark:bg-red-900/50 dark:text-red-300 p-3 rounded-md">No other active agents available to reassign customers to.</p>
                        )}
                        
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-700/50 px-6 py-3 flex justify-end space-x-2 rounded-b-lg">
                        <Button type="button" variant="secondary" onClick={onClose} disabled={isLoading}>Cancel</Button>
                        <Button type="submit" disabled={isLoading || otherAgents.length === 0}>
                            {isLoading ? 'Reassigning...' : 'Reassign'}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ReassignCustomersModal;