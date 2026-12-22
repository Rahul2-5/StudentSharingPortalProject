import React, { useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { z } from 'zod';
import { Lock } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import FormPanel from './FormPanel';
import { FloatingLabelInput } from '@/components/lightswind/floating-label-input';
import { PasswordStrength } from '@/components/lightswind/password-strength';

const schema = z.object({
  currentPassword: z.string().min(1, 'Enter your current password'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters'),
  confirmPassword: z.string().min(1, 'Type the new password again'),
}).refine((values) => values.newPassword === values.confirmPassword, {
  path: ['confirmPassword'],
  message: 'The new passwords don’t match',
});

/** The backend's messages start with the name of the field they are about. */
const fieldFor = (message) => {
  if (message?.startsWith('Current password')) return 'currentPassword';
  if (message?.startsWith('New password')) return 'newPassword';
  return null;
};

const PasswordForm = ({ email, onSaved, onCancel }) => {
  const { register, handleSubmit, control, setError, setFocus, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });
  const newPassword = useWatch({ control, name: 'newPassword' });

  useEffect(() => setFocus('currentPassword'), [setFocus]);

  const mutation = useMutation({
    mutationFn: ({ currentPassword, newPassword: next }) => api.put('/api/users/me/password', { currentPassword, newPassword: next }),
    onSuccess: () => {
      toast.success('Password changed');
      onSaved();
    },
    onError: (error) => {
      const message = error.response?.data?.error;
      const field = fieldFor(message);
      if (field) setError(field, { message }, { shouldFocus: true });
    },
  });
  const reason = mutation.isError ? mutation.error.response?.data?.error : null;

  return (
    <FormPanel
      id="password"
      title="Change your password"
      hint="You stay logged in on this device"
      failure={mutation.isError && !fieldFor(reason) && (reason || 'Your password couldn’t be changed. Try again in a moment.')}
      pending={mutation.isLoading}
      submitLabel="Change password"
      pendingLabel="Changing…"
      onSubmit={handleSubmit((values) => mutation.mutate(values))}
      onCancel={onCancel}
    >
      {/* Tells password managers which account the new password belongs to. */}
      <input type="text" autoComplete="username" value={email || ''} readOnly hidden />
      <div className="grid gap-4 md:grid-cols-3">
        <FloatingLabelInput type="password" label="Current password" icon={Lock} autoComplete="current-password" error={errors.currentPassword?.message} {...register('currentPassword')} />
        <div>
          <FloatingLabelInput type="password" label="New password" icon={Lock} autoComplete="new-password" aria-describedby="new-password-rules" error={errors.newPassword?.message} {...register('newPassword')} />
          <PasswordStrength id="new-password-rules" value={newPassword} className="mt-3" />
        </div>
        <FloatingLabelInput type="password" label="New password again" icon={Lock} autoComplete="new-password" error={errors.confirmPassword?.message} {...register('confirmPassword')} />
      </div>
    </FormPanel>
  );
};

export default PasswordForm;
