import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import * as firebaseService from '../utils/firebaseService';

const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement> & { label: string }> = ({ label, id, ...props }) => (
    <div>
        <label htmlFor={id} className="block text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>
        <input id={id} {...props} className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-pink-500 focus:border-pink-500 sm:text-sm" />
    </div>
);

const ProfilePage: React.FC = () => {
    const { user, refreshUser } = useAuth();
    const { showToast } = useToast();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [profile, setProfile] = useState({ firstName: '', surname: '' });
    const [password, setPassword] = useState({ newPassword: '', confirmPassword: '' });
    const [photoPreview, setPhotoPreview] = useState<string | null>(null);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (user) {
            setProfile({
                firstName: user.firstName,
                surname: user.surname,
            });
            setPhotoPreview(user.profilePicture || null);
        }
    }, [user]);
    
    if (!user) {
        return <p>Loading user profile...</p>;
    }
    
    const userCode = user.type === 'agent' ? user.agentCode : user.adminCode;
    const userCodeLabel = user.type === 'agent' ? 'Agent Code' : 'Admin Code';

    const handleProfileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setProfile(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setPassword(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setPhotoPreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handlePhotoUpload = async () => {
        if (photoPreview && photoPreview !== user.profilePicture) {
            setIsSaving(true);
            await firebaseService.updateUserPhoto(user.id, user.type, photoPreview);
            refreshUser({ ...user, profilePicture: photoPreview });
            showToast('Profile photo updated!', 'success');
            setIsSaving(false);
        }
    };

    const handleProfileSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        await firebaseService.updateUserDetails(user.id, user.type, profile.firstName, profile.surname);
        refreshUser({ ...user, ...profile });
        showToast('Profile updated successfully!', 'success');
        setIsSaving(false);
    };

    const handlePasswordSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (password.newPassword !== password.confirmPassword) {
            showToast('New passwords do not match.', 'error');
            return;
        }
        if (password.newPassword.length < 6) {
            showToast('New password must be at least 6 characters long.', 'error');
            return;
        }
        setIsSaving(true);
        try {
            await firebaseService.updatePassword(password.newPassword);
            showToast('Password changed successfully!', 'success');
            setPassword({ newPassword: '', confirmPassword: '' });
        } catch(error: any) {
            showToast(error.message, 'error');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="space-y-8 max-w-6xl mx-auto">
            <h2 className="text-3xl font-extrabold text-gray-800 dark:text-gray-100">Profile Settings</h2>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                <div className="lg:col-span-1">
                    <Card title="Profile Picture">
                        <div className="flex flex-col items-center text-center space-y-4">
                            <img 
                                src={photoPreview || `https://ui-avatars.com/api/?name=${user.firstName}+${user.surname}&background=random`} 
                                alt="Profile" 
                                className="w-40 h-40 rounded-full object-cover shadow-md"
                            />
                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handlePhotoChange}
                                accept="image/png, image/jpeg"
                                className="hidden"
                            />
                            <Button type="button" variant="secondary" onClick={() => fileInputRef.current?.click()} disabled={isSaving}>
                                Change Photo
                            </Button>
                            {photoPreview && photoPreview !== user.profilePicture && (
                                <Button type="button" onClick={handlePhotoUpload} disabled={isSaving}>
                                    {isSaving ? 'Saving...' : 'Save Photo'}
                                </Button>
                            )}
                        </div>
                    </Card>
                </div>

                <div className="lg:col-span-2 space-y-8">
                    <Card title="My Profile">
                        <form onSubmit={handleProfileSubmit} className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <Input label="First Name" name="firstName" value={profile.firstName} onChange={handleProfileChange} required />
                                <Input label="Surname" name="surname" value={profile.surname} onChange={handleProfileChange} required />
                                <Input label="User ID" name="id" value={user.id} disabled className="bg-gray-100 dark:bg-gray-600 cursor-not-allowed" />
                                <Input label={userCodeLabel} name="code" value={userCode} disabled className="bg-gray-100 dark:bg-gray-600 cursor-not-allowed" />
                            </div>
                            <div className="text-right pt-2">
                                <Button type="submit" disabled={isSaving}>
                                    {isSaving ? 'Saving...' : 'Save Changes'}
                                </Button>
                            </div>
                        </form>
                    </Card>

                    <Card title="Change Password">
                        <form onSubmit={handlePasswordSubmit} className="space-y-4">
                            <Input label="New Password" name="newPassword" type="password" value={password.newPassword} onChange={handlePasswordChange} required />
                            <Input label="Confirm New Password" name="confirmPassword" type="password" value={password.confirmPassword} onChange={handlePasswordChange} required />
                            <div className="text-right pt-2">
                                <Button type="submit" disabled={isSaving}>
                                    {isSaving ? 'Saving...' : 'Change Password'}
                                </Button>
                            </div>
                        </form>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default ProfilePage;