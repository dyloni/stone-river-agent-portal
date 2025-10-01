
import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { useToast } from '../contexts/ToastContext';
import Logo from '../components/ui/Logo';
import ForgotPasswordModal from '../components/modals/ForgotPasswordModal';

const Login: React.FC = () => {
  const { login } = useAuth();
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('password123'); // Default for demo
  const [isLoading, setIsLoading] = useState(false);
  const [isForgotModalOpen, setForgotModalOpen] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await login(email, password);
      // Successful login is handled by the AuthContext listener
    } catch (error: any) {
      showToast(error.message || 'Invalid credentials.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 flex items-center justify-center p-4">
        <div className="max-w-md w-full">
            <div className="flex justify-center mb-8">
                <Logo />
            </div>
            <Card title="Agent & Admin Portal">
                <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Email Address</label>
                  <div className="mt-1">
                    <input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-pink-500 focus:border-pink-500 sm:text-sm"
                      placeholder="e.g., admin@stoneriver.com"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="password"  className="block text-sm font-medium text-gray-700 dark:text-gray-300">Password</label>
                  <div className="mt-1">
                     <input
                      id="password"
                      name="password"
                      type="password"
                      autoComplete="current-password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-pink-500 focus:border-pink-500 sm:text-sm"
                    />
                  </div>
                </div>
                 <div className="flex items-center justify-end">
                    <div className="text-sm">
                        <button type="button" onClick={() => setForgotModalOpen(true)} className="font-medium text-pink-600 hover:text-pink-500">
                            Forgot your password?
                        </button>
                    </div>
                </div>

                <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading ? 'Signing in...' : 'Sign in'}
                </Button>
                </form>
            </Card>
            <div className="text-center mt-4 text-sm text-gray-600 dark:text-gray-400">
                <p>Demo Agent: <strong className="font-mono">tonderai.m@stoneriver.com</strong></p>
                <p>Demo Admin: <strong className="font-mono">admin@stoneriver.com</strong></p>
                <p>Password: <strong className="font-mono">password123</strong></p>
            </div>
        </div>
    </div>
    {isForgotModalOpen && <ForgotPasswordModal onClose={() => setForgotModalOpen(false)} />}
    </>
  );
};

export default Login;