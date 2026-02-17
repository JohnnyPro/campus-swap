'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';

const ErrorIcon = () => (
  <svg className="h-3 w-3 shrink-0" viewBox="0 0 20 20" fill="currentColor">
    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
  </svg>
);

export default function SignupPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [dormRoom, setDormRoom] = useState('');
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const { signup } = useAuth();

  const validators: Record<string, (v: string) => string> = {
    name: (v) => {
      if (!v.trim()) return 'Name is required';
      if (v.trim().length < 2) return 'Name must be at least 2 characters';
      return '';
    },
    email: (v) => {
      if (!v.trim()) return 'Email is required';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return 'Please enter a valid email address';
      return '';
    },
    password: (v) => {
      if (!v) return 'Password is required';
      if (v.length < 6) return 'Password must be at least 6 characters';
      return '';
    },
  };

  const validate = (): boolean => {
    const errors: Record<string, string> = {};

    for (const [key, fn] of Object.entries(validators)) {
      const value = key === 'name' ? name : key === 'email' ? email : password;
      const err = fn(value);
      if (err) errors[key] = err;
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleFieldChange = (field: string, value: string) => {
    if (field === 'name') setName(value);
    else if (field === 'email') setEmail(value);
    else if (field === 'password') setPassword(value);
    else if (field === 'dormRoom') setDormRoom(value);

    // Clear inline error on typing if one is showing
    if (fieldErrors[field] && validators[field]) {
      const err = validators[field](value);
      setFieldErrors((prev) => ({ ...prev, [field]: err }));
    }
  };

  const handleBlur = (field: string, value: string) => {
    if (!validators[field]) return;
    const err = validators[field](value);
    if (err) setFieldErrors((prev) => ({ ...prev, [field]: err }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!validate()) return;

    setLoading(true);
    try {
      await signup(email, password, name, dormRoom || undefined);
    } catch (err: any) {
      setError(err.message || 'Failed to create account');
    } finally {
      setLoading(false);
    }
  };

  const inputClass = (field: string) =>
    fieldErrors[field]
      ? 'border-red-400 focus:ring-red-400 focus:border-red-400'
      : 'border-purple-200 focus:border-purple-400 focus:ring-purple-400';

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 flex items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md shadow-xl border-purple-100 bg-white/80 backdrop-blur-sm">
        <CardHeader className="space-y-1 text-center pb-8">
          <CardTitle className="text-3xl font-bold text-gray-900">Join CampusSwap</CardTitle>
          <CardDescription className="text-base">Start trading with your campus community</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="space-y-2">
              <Label htmlFor="name" className="text-gray-900">Full Name</Label>
              <Input
                id="name"
                type="text"
                placeholder="John Doe"
                value={name}
                onChange={(e) => handleFieldChange('name', e.target.value)}
                onBlur={() => handleBlur('name', name)}
                className={inputClass('name')}
              />
              {fieldErrors.name && (
                <p className="text-xs text-red-600 flex items-center gap-1"><ErrorIcon />{fieldErrors.name}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="email" className="text-gray-900">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@university.edu"
                value={email}
                onChange={(e) => handleFieldChange('email', e.target.value)}
                onBlur={() => handleBlur('email', email)}
                className={inputClass('email')}
              />
              {fieldErrors.email && (
                <p className="text-xs text-red-600 flex items-center gap-1"><ErrorIcon />{fieldErrors.email}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="text-gray-900">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="At least 6 characters"
                value={password}
                onChange={(e) => handleFieldChange('password', e.target.value)}
                onBlur={() => handleBlur('password', password)}
                className={inputClass('password')}
              />
              {fieldErrors.password && (
                <p className="text-xs text-red-600 flex items-center gap-1"><ErrorIcon />{fieldErrors.password}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="dormRoom" className="text-gray-900">Dorm Room <span className="text-gray-400 font-normal">(optional)</span></Label>
              <Input
                id="dormRoom"
                type="text"
                placeholder="e.g., Building A, Room 123"
                value={dormRoom}
                onChange={(e) => handleFieldChange('dormRoom', e.target.value)}
                className="border-purple-200 focus:border-purple-400 focus:ring-purple-400"
              />
            </div>
            {error && <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">{error}</p>}
            <Button type="submit" className="w-full h-11 shadow-lg shadow-purple-500/20" disabled={loading}>
              {loading ? 'Creating account...' : 'Create Account'}
            </Button>
          </form>
          <p className="mt-6 text-center text-sm text-gray-600">
            Already have an account?{' '}
            <Link href="/login" className="font-semibold text-purple-600 hover:text-purple-700 hover:underline">
              Sign in
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
