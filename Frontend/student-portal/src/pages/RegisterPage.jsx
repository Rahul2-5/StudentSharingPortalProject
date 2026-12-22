import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import { Book, BookOpen, Building, Hash, Loader2, Lock, Mail, User } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { FloatingLabelInput, FloatingLabelSelect } from '@/components/lightswind/floating-label-input';
import { PasswordStrength } from '@/components/lightswind/password-strength';

const PROGRAMS = ['B.Tech', 'M.Tech', 'BCA', 'MCA', 'B.Sc', 'M.Sc', 'BBA', 'MBA', 'B.Com', 'M.Com', 'B.A', 'M.A', 'Other'];

const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters'),
    email: z.string().trim().email('Please enter a valid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
    program: z.string().min(1, 'Please select your program'),
    otherProgram: z.string().optional(),
    college: z.string().optional(),
    semester: z.string().optional(),
  })
  .superRefine((values, context) => {
    if (values.password !== values.confirmPassword) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['confirmPassword'],
        message: 'Passwords do not match',
      });
    }

    if (values.program === 'Other' && !values.otherProgram?.trim()) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['otherProgram'],
        message: 'Please specify your program',
      });
    }
  });

const RegisterPage = () => {
  const navigate = useNavigate();
  const { login, isAuthenticated, loading: authLoading } = useAuth();

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      program: '',
      otherProgram: '',
      college: '',
      semester: '',
    },
  });

  const passwordValue = useWatch({ control, name: 'password', defaultValue: '' });
  const program = useWatch({ control, name: 'program', defaultValue: '' });

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [authLoading, isAuthenticated, navigate]);

  const mutation = useMutation({
    mutationFn: async (values) => {
      const payload = {
        name: values.name,
        email: values.email,
        password: values.password,
        program: values.program === 'Other' ? values.otherProgram.trim() : values.program,
        college: values.college || '',
        semester: values.semester ? Number(values.semester) : null,
      };

      const response = await api.post('/api/auth/register', payload);
      return response.data;
    },
    onSuccess: (data) => {
      login(data);
      toast.success(`Account ready, ${data.name || 'student'}!`);
      navigate('/dashboard', { replace: true });
    },
    onError: (error) => {
      toast.error(error.response?.data?.error || 'Registration failed. Please try again.');
    },
  });

  const onSubmit = (values) => {
    mutation.mutate(values);
  };

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10 dark:bg-slate-950">
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-6 py-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <Loader2 className="h-5 w-5 animate-spin text-brand-600 dark:text-brand-400" />
          <span className="text-sm font-medium text-slate-600 dark:text-slate-400">Preparing your account workspace...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 bg-[radial-gradient(circle_at_top,_rgba(79,70,229,0.12),_transparent_55%)] px-4 py-10 dark:bg-slate-950 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-center gap-8 lg:flex-row">
        <div className="glass-surface w-full max-w-3xl rounded-3xl p-6 sm:p-8 lg:p-10">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-600 text-white shadow-sm">
              <BookOpen size={22} />
            </div>
            <div>
              <p className="text-lg font-semibold text-slate-900 dark:text-white">Create your account</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">Join the student community and start sharing resources.</p>
            </div>
          </div>

          <form className="mt-8 grid gap-5 md:grid-cols-2" onSubmit={handleSubmit(onSubmit)} noValidate>
            <div className="md:col-span-2">
              <FloatingLabelInput id="name" label="Full name" icon={User} autoComplete="name" error={errors.name?.message} {...register('name')} />
            </div>

            <div className="md:col-span-2">
              <FloatingLabelInput id="email" type="email" label="Email address" icon={Mail} autoComplete="email" error={errors.email?.message} {...register('email')} />
            </div>

            <div>
              <FloatingLabelInput
                id="password"
                type="password"
                label="Password"
                icon={Lock}
                autoComplete="new-password"
                aria-describedby="password-requirements"
                error={errors.password?.message}
                {...register('password')}
              />
              <PasswordStrength id="password-requirements" value={passwordValue} className="mt-3" />
            </div>

            <FloatingLabelInput
              id="confirmPassword"
              type="password"
              label="Confirm password"
              icon={Lock}
              autoComplete="new-password"
              error={errors.confirmPassword?.message}
              {...register('confirmPassword')}
            />

            <div className="md:col-span-2">
              <FloatingLabelSelect id="program" label="Program" icon={Book} error={errors.program?.message} {...register('program')}>
                <option value="">Select your program</option>
                {PROGRAMS.map((option) => <option key={option} value={option}>{option}</option>)}
              </FloatingLabelSelect>
            </div>

            {program === 'Other' ? (
              <div className="md:col-span-2">
                <FloatingLabelInput
                  id="otherProgram"
                  label="Your program, for example PhD or B.LIS"
                  icon={Book}
                  error={errors.otherProgram?.message}
                  {...register('otherProgram')}
                />
              </div>
            ) : null}

            <FloatingLabelInput id="college" label="College (optional)" icon={Building} {...register('college')} />

            <FloatingLabelInput id="semester" type="number" min="1" max="8" label="Semester, 1 to 8 (optional)" icon={Hash} {...register('semester')} />

            <div className="md:col-span-2">
              <button
                type="submit"
                disabled={mutation.isPending}
                className="flex w-full items-center justify-center rounded-2xl bg-brand-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-brand-400"
              >
                {mutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating account...
                  </>
                ) : (
                  'Create account'
                )}
              </button>
            </div>
          </form>

          <div className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-brand-600 transition hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300">
              Sign in instead
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
