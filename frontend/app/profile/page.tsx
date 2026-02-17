'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { userApi, type UpdateProfileData } from '@/lib/api';
import { useRouter } from 'next/navigation';

export default function ProfilePage() {
  const { user, loading: authLoading, updateUser } = useAuth();
  const [name, setName] = useState('');
  const [dormRoom, setDormRoom] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
    if (user) {
      setName(user.name);
      setDormRoom(user.dormRoom || '');
    }
  }, [user, authLoading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const updateData: UpdateProfileData = { name, dormRoom };
      if (password) {
        updateData.password = password;
      }

      const updatedUser = await userApi.updateProfile(updateData);
      updateUser(updatedUser);
      setSuccess('Profile updated successfully');
      setPassword('');
    } catch (err: any) {
      setError(err.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-purple-600">Loading...</p>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50/30 via-pink-50/20 to-blue-50/30">
      <div className="max-w-2xl mx-auto px-4 py-12">
        <Card className="shadow-xl border-purple-100 bg-white/80 backdrop-blur-sm">
          <CardHeader className="pb-8">
            <CardTitle className="text-3xl font-bold text-gray-900">Profile Settings</CardTitle>
            <CardDescription className="text-base">Manage your account information</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-gray-900">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={user.email}
                  disabled
                  className="bg-gray-50 border-gray-200"
                />
                <p className="text-xs text-gray-500">Email cannot be changed</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="name" className="text-gray-900">Full Name</Label>
                <Input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="border-purple-200 focus:border-purple-400 focus:ring-purple-400"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dormRoom" className="text-gray-900">Dorm Room</Label>
                <Input
                  id="dormRoom"
                  type="text"
                  placeholder="e.g., Building A, Room 123"
                  value={dormRoom}
                  onChange={(e) => setDormRoom(e.target.value)}
                  className="border-purple-200 focus:border-purple-400 focus:ring-purple-400"
                />
                <p className="text-xs text-purple-600">
                  Your dorm room will be shared when arranging swaps
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="password" className="text-gray-900">New Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Leave blank to keep current password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={6}
                  className="border-purple-200 focus:border-purple-400 focus:ring-purple-400"
                />
              </div>
              {error && <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">{error}</p>}
              {success && <p className="text-sm text-green-600 bg-green-50 p-3 rounded-lg">{success}</p>}
              <Button type="submit" disabled={loading} className="w-full h-11 shadow-lg shadow-purple-500/20">
                {loading ? 'Updating...' : 'Update Profile'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
