import React from 'react';
import { Link, useLocation, useOutletContext } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import { Lock, Mail } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import FormAlert from '../components/auth/FormAlert';
import SubmitButton from '../components/auth/SubmitButton';
import { useAuth } from '../context/AuthContext';
import usePageTitle from '../hooks/usePageTitle';
import { isForUpload } from '../utils/nextPage';
import { FloatingLabelInput } from '@/components/lightswind/floating-label-input';

const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(1, 'Enter your password'),
});

const LoginPage = () => {
  usePageTitle('Log in');
  const { state } = useLocation();
  const { onRefused } = useOutletContext();
  const { login } = useAuth();

  const {
    register,
    handleSubmit,
    setFocus,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const mutation = useMutation({
    mutationFn: async (values) => {
      const response = await api.post('/api/auth/login', {
        email: values.email,
        password: values.password,
      });
      return response.data;
    },
    // AuthLayout opens the right page as soon as there is a signed-in user.
    onSuccess: (data) => {
      login(data);
      toast.success(`Logged in as ${data.name || 'a student'}`);
    },
    onError: () => {
      setFocus('password', { shouldSelect: true });
      onRefused();
    },
  });

  return (
    <div className="w-full max-w-md">
      <h1 className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">{isForUpload(state) ? 'Log in to upload' : 'Log in'}</h1>
      <p className="mt-2 text-base text-slate-600 dark:text-slate-400">
        New here?{' '}
        <Link to="/register" state={state} className="font-semibold text-brand-700 underline-offset-4 hover:underline dark:text-brand-300">
          Create an account
        </Link>
      </p>

      <form className="mt-8 space-y-5" onSubmit={handleSubmit((values) => mutation.mutate(values))} noValidate>
        {mutation.isError && (
          <FormAlert>{mutation.error.response?.data?.error || 'You couldn’t be logged in. Check your connection and try again.'}</FormAlert>
        )}

        <FloatingLabelInput
          id="email"
          type="email"
          label="Email address"
          icon={Mail}
          autoComplete="email"
          error={errors.email?.message}
          {...register('email')}
        />

        <FloatingLabelInput
          id="password"
          type="password"
          label="Password"
          icon={Lock}
          autoComplete="current-password"
          error={errors.password?.message}
          {...register('password')}
        />

        <SubmitButton pending={mutation.isPending || mutation.isSuccess} pendingLabel="Logging in…">Log in</SubmitButton>
      </form>
    </div>
  );
};

export default LoginPage;
