import React, { useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { z } from 'zod';
import { Book, Building, CalendarDays, User } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import FormPanel from './FormPanel';
import { FloatingLabelInput, FloatingLabelSelect } from '@/components/lightswind/floating-label-input';

const SEMESTERS = ['1', '2', '3', '4', '5', '6', '7', '8'];

const schema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters'),
  college: z.string().trim(),
  program: z.string().trim(),
  semester: z.string(),
});

const DetailsForm = ({ user, onPreview, onSaved, onCancel }) => {
  const { register, handleSubmit, control, setFocus, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: user?.name || '',
      college: user?.college || '',
      program: user?.program || '',
      semester: user?.semester ? String(user.semester) : '',
    },
  });
  const [name, college, program, semester] = useWatch({ control, name: ['name', 'college', 'program', 'semester'] });

  useEffect(() => setFocus('name'), [setFocus]);

  // The card above shows the new details while they are typed, and the saved ones after closing.
  useEffect(() => {
    onPreview({ name: name.trim(), college: college.trim(), program: program.trim(), semester: Number(semester) || null });
  }, [onPreview, name, college, program, semester]);
  useEffect(() => () => onPreview(null), [onPreview]);

  const mutation = useMutation({
    mutationFn: async (values) => {
      const response = await api.put('/api/users/me', { ...values, semester: values.semester ? Number(values.semester) : null });
      return response.data;
    },
    onSuccess: (data) => {
      toast.success('Profile updated');
      onSaved(data);
    },
  });

  return (
    <FormPanel
      id="details"
      title="Edit your profile"
      hint="Your semester and program decide what the dashboard suggests to you"
      failure={mutation.isError && (mutation.error.response?.data?.error || 'Your profile couldn’t be saved. Try again in a moment.')}
      pending={mutation.isLoading}
      submitLabel="Save changes"
      pendingLabel="Saving…"
      onSubmit={handleSubmit((values) => mutation.mutate(values))}
      onCancel={onCancel}
    >
      <div className="grid gap-4 md:grid-cols-2">
        <FloatingLabelInput label="Full name" icon={User} autoComplete="name" maxLength={100} error={errors.name?.message} {...register('name')} />
        <FloatingLabelInput label="College" icon={Building} autoComplete="organization" maxLength={150} error={errors.college?.message} {...register('college')} />
        <FloatingLabelInput label="Program" icon={Book} maxLength={100} error={errors.program?.message} {...register('program')} />
        <FloatingLabelSelect label="Semester" icon={CalendarDays} error={errors.semester?.message} {...register('semester')}>
          {/* The backend keeps the old semester when none is sent, so it can be changed but not cleared. */}
          {!user?.semester && <option value="">Not set</option>}
          {SEMESTERS.map((value) => <option key={value} value={value}>Semester {value}</option>)}
        </FloatingLabelSelect>
      </div>
    </FormPanel>
  );
};

export default DetailsForm;
