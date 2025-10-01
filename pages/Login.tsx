import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { MOCK_AGENTS, MOCK_ADMINS } from '../constants';
import { useToast } from '../contexts/ToastContext';
import Logo from '../components/ui/Logo';

const Login: React.FC = () => {
  const { login } = useAuth();
  const { showToast } = useToast();
  const [userType, setUserType] = useState<'agent' | 'admin'>('agent');
  const [selectedId, setSelectedId] = useState<number | ''>('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedId) {
       if (userType === 'agent') {
        const agent = MOCK_AGENTS.find(a => a.id === selectedId);
        if (agent && agent.status === 'inactive') {
          showToast('Your account is inactive. Please contact an administrator.', 'error');
          return;
        }
      }
      login(selectedId, userType);
    }
  };

  const users = userType === 'agent' ? MOCK_AGENTS : MOCK_ADMINS;

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 flex items-center justify-center p-4">
        <div className="max-w-md w-full">
            <div className="flex justify-center mb-8">
                <Logo />
            </div>
            <Card title="Agent & Admin Portal">
                <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <div className="flex border-b border-gray-200 dark:border-gray-700">
                    <button
                        type="button"
                        onClick={() => { setUserType('agent'); setSelectedId(''); }}
                        className={`flex-1 py-2 font-semibold ${userType === 'agent' ? 'text-pink-600 dark:text-pink-400 border-b-2 border-pink-600' : 'text-gray-500 dark:text-gray-400'}`}
                    >
                        Agent Login
                    </button>
                    <button
                        type="button"
                        onClick={() => { setUserType('admin'); setSelectedId(''); }}
                        className={`flex-1 py-2 font-semibold ${userType === 'admin' ? 'text-pink-600 dark:text-pink-400 border-b-2 border-pink-600' : 'text-gray-500 dark:text-gray-400'}`}
                    >
                        Admin Login
                    </button>
                    </div>
                </div>
                <div>
                    <label htmlFor="user-select" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Select User</label>
                    <select
                    id="user-select"
                    value={selectedId}
                    onChange={(e) => setSelectedId(Number(e.target.value))}
                    className="mt-1 block w-full pl-3 pr-10 py-2 text-base bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-pink-500 focus:border-pink-500 sm:text-sm rounded-md"
                    required
                    >
                    <option value="">-- Please select a user --</option>
                    {users.map(user => (
                        <option key={user.id} value={user.id}>
                        {user.firstName} {user.surname} (ID: {user.id})
                        </option>
                    ))}
                    </select>
                </div>
                <Button type="submit" className="w-full">
                    Login
                </Button>
                </form>
            </Card>
        </div>
    </div>
  );
};

export default Login;
