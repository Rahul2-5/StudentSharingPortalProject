import React, { useEffect } from 'react';
import { Link, useLocation, useOutletContext } from 'react-router-dom';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import { Book, Building, CalendarDays, Lock, Mail, User } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import FormAlert from '../components/auth/FormAlert';
import SubmitButton from '../components/auth/SubmitButton';
import { useAuth } from '../context/AuthContext';
import usePageTitle from '../hooks/usePageTitle';
import { isForUpload } from '../utils/nextPage';
import { FloatingLabelInput, FloatingLabelSelect } from '@/components/lightswind/floating-label-input';
import { PasswordStrength } from '@/components/lightswind/password-strength';

const PROGRAMS = ['B.Tech', 'M.Tech', 'BCA', 'MCA', 'B.Sc', 'M.Sc', 'BBA', 'MBA', 'B.Com', 'M.Com', 'B.A', 'M.A', 'Other'];
const SEMESTERS = ['1', '2', '3', '4', '5', '6', '7', '8'];

const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters'),
    email: z.string().trim().email('Enter a valid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string().min(1, 'Enter the password again'),
    program: z.string().min(1, 'Choose your program'),
    otherProgram: z.string().optional(),
    college: z.string().optional(),
    semester: z.string().optional(),
  })
  .superRefine((values, context) => {
    if (values.password !== values.confirmPassword) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['confirmPassword'],
        message: 'The passwords don’t match',
      });
    }

    if (values.program === 'Other' && !values.otherProgram?.trim()) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['otherProgram'],
        message: 'Enter your program',
      });
    }
  });

/** The backend answers a used address with "Email already registered: ...". */
const isEmailTaken = (message) => message?.startsWith('Email already registered');

const legendClass = 'mb-4 font-display text-lg font-semibold text-slate-900 dark:text-white';

const RegisterPage = () => {
  usePageTitle('Create account');
  const { state } = useLocation();
  const { onCardChange, onRefused } = useOutletContext();
  const { login } = useAuth();

  const {
    register,
    handleSubmit,
    control,
    setError,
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

  const [password, name, program, otherProgram, college, semester] = useWatch({
    control,
    name: ['password', 'name', 'program', 'otherProgram', 'college', 'semester'],
  });

  // The student card on the panel fills in along with the form.
  useEffect(() => {
    onCardChange({
      name: name.trim(),
      program: program === 'Other' ? otherProgram.trim() : program,
      college: college.trim(),
      semester: semester ? Number(semester) : null,
    });
  }, [onCardChange, name, program, otherProgram, college, semester]);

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
    // AuthLayout opens the right page as soon as there is a signed-in user.
    onSuccess: (data) => {
      login(data);
      toast.success(`Account created for ${data.name || 'a student'}`);
    },
    onError: (error) => {
      const message = error.response?.data?.error;
      if (isEmailTaken(message)) setError('email', { message }, { shouldFocus: true });
      onRefused();
    },
  });
  const failure = mutation.isError ? mutation.error.response?.data?.error || 'Your account couldn’t be created. Try again in a moment.' : null;

  return (
    <div className="w-full max-w-lg">
      <h1 className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">{isForUpload(state) ? 'Create an account to upload' : 'Create your account'}</h1>
      <p className="mt-2 text-base text-slate-600 dark:text-slate-400">
        Already have an account?{' '}
        <Link to="/login" state={state} className="font-semibold text-brand-700 underline-offset-4 hover:underline dark:text-brand-300">
          Log in instead
        </Link>
      </p>

      <form className="mt-8 space-y-8" onSubmit={handleSubmit((values) => mutation.mutate(values))} noValidate>
        <fieldset className="grid gap-4 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2">
          <legend className={legendClass}>About you</legend>
          <div className="col-span-full">
            <FloatingLabelInput id="name" label="Full name" icon={User} autoComplete="name" error={errors.name?.message} {...register('name')} />
          </div>

          <FloatingLabelSelect id="program" label="Program" icon={Book} error={errors.program?.message} {...register('program')}>
            <option value="">Select your program</option>
            {PROGRAMS.map((option) => <option key={option} value={option}>{option}</option>)}
          </FloatingLabelSelect>

          <FloatingLabelSelect id="semester" label="Semester (optional)" icon={CalendarDays} {...register('semester')}>
            <option value="">No semester</option>
            {SEMESTERS.map((option) => <option key={option} value={option}>Semester {option}</option>)}
          </FloatingLabelSelect>

          {program === 'Other' && (
            <div className="col-span-full">
              <FloatingLabelInput
                id="otherProgram"
                label="Your program, for example PhD or B.LIS"
                icon={Book}
                error={errors.otherProgram?.message}
                {...register('otherProgram')}
              />
            </div>
          )}

          <div className="col-span-full">
            <FloatingLabelInput id="college" label="College (optional)" icon={Building} {...register('college')} />
          </div>
        </fieldset>

        <fieldset className="grid gap-4">
          <legend className={legendClass}>Login details</legend>
          <FloatingLabelInput id="email" type="email" label="Email address" icon={Mail} autoComplete="email" error={errors.email?.message} {...register('email')} />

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
            <PasswordStrength id="password-requirements" value={password} className="mt-3" />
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
        </fieldset>

        <div className="space-y-4">
          {failure && !isEmailTaken(failure) && <FormAlert>{failure}</FormAlert>}
          <SubmitButton pending={mutation.isPending || mutation.isSuccess} pendingLabel="Creating account…">Create account</SubmitButton>
        </div>
      </form>
    </div>
  );
};

export default RegisterPage;
