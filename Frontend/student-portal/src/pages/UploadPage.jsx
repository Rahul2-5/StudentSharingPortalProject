import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AlertCircle, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import FileSheet from '../components/FileSheet';
import MaterialLink from '../components/MaterialLink';
import MaterialFace, { cardClass } from '../components/MaterialFace';
import DropZone from '../components/upload/DropZone';
import MeteorPanel from '../components/upload/MeteorPanel';
import { panelButton, panelSecondaryButton, primaryButton, secondaryButton } from '../components/ui/buttons';
import { categoryForType, formatFileSize, titleFromFile } from '../utils/files';
import { mostUsed } from '../utils/frequent';
import { useAuth } from '../context/AuthContext';
import { useMaterials } from '../hooks/useMaterials';
import usePageTitle from '../hooks/usePageTitle';
import { refreshMaterials } from '../utils/materialQueries';
import { useSheetStyle } from '../utils/transitions';
import { InteractiveCard } from '@/components/lightswind/interactive-card';
import { SmartRadioGroup } from '@/components/lightswind/smart-radio-group';
import { TagInput } from '@/components/lightswind/tag-input';

const MAX_FILE_SIZE = 20 * 1024 * 1024;
const ALLOWED_TYPES = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg', 'application/vnd.ms-powerpoint', 'application/vnd.openxmlformats-officedocument.presentationml.presentation', 'text/plain'];
const FORMATS = 'PDF, PNG, JPG, PPT, PPTX or TXT';

const CATEGORIES = [
  { value: 'PDF', label: 'PDF' },
  { value: 'IMAGE', label: 'Image' },
  { value: 'PPT', label: 'PPT' },
  { value: 'OTHER', label: 'Other' },
].map((option) => ({ ...option, icon: <FileSheet category={option.value} className="!h-11 !w-9 !p-1" /> }));

const SEMESTERS = ['1', '2', '3', '4', '5', '6', '7', '8'];

const uploadSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters'),
  description: z.string().optional(),
  subject: z.string().optional(),
  department: z.string().optional(),
  semester: z.string().optional(),
  category: z.string().min(1, 'Choose a category'),
  tags: z.array(z.string()),
});

const fieldClass = (error) => `block w-full rounded-2xl border bg-white px-4 py-3 text-base text-slate-900 outline-none transition-colors placeholder:text-slate-500 disabled:opacity-60 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-400 sm:text-sm ${
  error ? 'border-rose-400' : 'border-slate-200 focus:border-brand-500 dark:border-slate-700 dark:focus:border-brand-400'
}`;

const Field = ({ id, label, optional = false, error, className = '', children }) => (
  <div className={className}>
    <label htmlFor={id} className="mb-2 block text-sm font-medium text-slate-800 dark:text-slate-200">
      {label}
      {optional && <span className="font-normal text-slate-500 dark:text-slate-400"> (optional)</span>}
    </label>
    {children}
    {error && <p id={`${id}-error`} className="mt-2 text-sm text-rose-700 dark:text-rose-400">{error.message}</p>}
  </div>
);

/** Names the library already uses, so files on one subject end up under one name. */
const Suggestions = ({ id, materials, field }) => (
  <datalist id={id}>
    {mostUsed(materials, field).map(({ name }) => <option key={name.toLowerCase()} value={name} />)}
  </datalist>
);

const Preview = ({ file, url }) => {
  if (url && file.type.includes('image')) {
    return <img src={url} alt={`Preview of ${file.name}`} className="mx-auto max-h-[520px] max-w-full rounded-xl object-contain" />;
  }
  if (url) {
    return <iframe title={`Preview of ${file.name}`} src={url} className="h-[520px] w-full rounded-xl border border-[var(--line)] bg-white" />;
  }
  return <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">This file type can’t be previewed here. Other students can download it once it’s approved.</p>;
};

/** The card other students will see, filled in as the form is. Screen readers have the form itself. */
const CardPreview = ({ control }) => {
  const { user } = useAuth();
  const values = useWatch({ control });
  const name = values.title?.trim();
  return (
    <InteractiveCard className={`${cardClass} max-w-[340px] pb-6`} aria-hidden="true">
      <MaterialFace
        material={{ ...values, uploaderName: user?.name }}
        title={<span className={`line-clamp-2 break-words ${name ? 'text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400'}`}>{name || 'Your title'}</span>}
      />
    </InteractiveCard>
  );
};

const NEXT_STEPS = [
  { title: 'An admin checks your file', text: 'You can follow its status on your profile' },
  { title: 'It appears in the library', text: 'Add a semester and it also goes in that semester’s folder on the dashboard' },
  { title: 'Other students can use it', text: 'They can download it, rate it and generate an AI summary' },
];

const NextSteps = () => (
  <ol className="space-y-5">
    {NEXT_STEPS.map((step, index) => (
      <li key={step.title} className="flex gap-4">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-300 font-display text-sm font-semibold text-slate-700 dark:border-slate-600 dark:text-slate-200" aria-hidden="true">{index + 1}</span>
        <div>
          <h3 className="pt-1 text-base font-semibold text-slate-900 dark:text-white">{step.title}</h3>
          <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{step.text}</p>
        </div>
      </li>
    ))}
  </ol>
);

const UploadDone = ({ material, onReset }) => {
  const headingRef = useRef(null);
  const sheetStyle = useSheetStyle(material.id, 'uploaded');
  const isLive = material.status === 'APPROVED';

  // The form is gone, so move keyboard and screen-reader users to the result.
  useEffect(() => {
    window.scrollTo(0, 0);
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <MeteorPanel mood="calm" face="happy" category={material.category} sheetStyle={sheetStyle}>
      {(contentTop) => (
        <div className="relative px-6 pb-10 text-center" style={{ paddingTop: contentTop }}>
          <h2 ref={headingRef} tabIndex={-1} className="text-2xl font-semibold tracking-tight outline-none sm:text-3xl">
            {isLive ? 'Your material is in the library' : 'Sent for approval'}
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-balance break-words text-base text-brand-100">
            {isLive ? `Students can now find “${material.title}”` : `“${material.title}” will appear in the library once an admin approves it`}
          </p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <button type="button" onClick={onReset} className={panelButton}>
              Upload another
            </button>
            <MaterialLink id={material.id} place="uploaded" className={panelSecondaryButton}>
              View material
            </MaterialLink>
          </div>
        </div>
      )}
    </MeteorPanel>
  );
};

const UploadPage = () => {
  usePageTitle('Upload material');
  const queryClient = useQueryClient();
  const dropZoneRef = useRef(null);
  const [file, setFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [fileError, setFileError] = useState('');
  const [uploaded, setUploaded] = useState(null);
  const { data: library = [] } = useMaterials();
  // The title that came from the file's name. It is replaced with the file, unless the person changed it.
  const suggestedTitle = useRef('');

  const {
    register,
    control,
    handleSubmit,
    reset,
    getValues,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(uploadSchema),
    defaultValues: {
      title: '',
      description: '',
      subject: '',
      department: '',
      semester: '',
      category: 'PDF',
      tags: [],
    },
  });

  const mutation = useMutation({
    mutationFn: async (values) => {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('title', values.title);
      formData.append('category', values.category);
      if (values.description) formData.append('description', values.description);
      if (values.subject) formData.append('subject', values.subject);
      if (values.department) formData.append('department', values.department);
      if (values.semester) formData.append('semester', values.semester);
      if (values.tags.length) formData.append('tags', values.tags.join(', '));

      const response = await api.post('/api/materials/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (event) => setUploadProgress(Math.round((event.loaded * 100) / (event.total || 1))),
      });
      return response.data;
    },
    onSuccess: (data) => {
      setUploaded(data);
      refreshMaterials(queryClient);
      toast.success('Material uploaded');
    },
    onError: (error) => {
      setUploadProgress(0);
      // The server's 20 MB limit covers the whole request, so a file right at the limit can still be refused.
      const fallback = error.response?.status === 413
        ? 'This file is too large. Choose one under 20 MB.'
        : 'The file couldn’t be uploaded. Try again in a moment.';
      toast.error(error.response?.data?.error || fallback);
    },
  });

  const previewUrl = useMemo(
    () => (file && /pdf|image/.test(file.type) ? window.URL.createObjectURL(file) : null),
    [file],
  );

  useEffect(() => {
    if (!previewUrl) return undefined;
    return () => window.URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  const handleFile = (nextFile) => {
    if (!ALLOWED_TYPES.includes(nextFile.type)) {
      setFileError(`“${nextFile.name}” isn’t a supported file type. Choose a ${FORMATS} file.`);
      return;
    }
    if (nextFile.size > MAX_FILE_SIZE) {
      setFileError(`“${nextFile.name}” is ${formatFileSize(nextFile.size)}. The limit is 20 MB.`);
      return;
    }
    setFileError('');
    setFile(nextFile);
    setValue('category', categoryForType(nextFile.type));
    if (getValues('title') === suggestedTitle.current) {
      suggestedTitle.current = titleFromFile(nextFile.name);
      setValue('title', suggestedTitle.current, { shouldValidate: Boolean(errors.title) });
    }
  };

  const removeFile = () => {
    setFile(null);
    setFileError('');
    dropZoneRef.current?.focus();
  };

  const requireFile = () => {
    if (!file) setFileError('Choose a file to upload');
    return Boolean(file);
  };

  const onSubmit = (values) => {
    if (!requireFile()) {
      dropZoneRef.current?.scrollIntoView({ block: 'center' });
      dropZoneRef.current?.focus({ preventScroll: true });
      return;
    }
    setUploadProgress(0);
    mutation.mutate(values);
  };

  const resetUpload = () => {
    setFile(null);
    setFileError('');
    setUploadProgress(0);
    setUploaded(null);
    suggestedTitle.current = '';
    reset();
  };

  return (
    <>
      <header>
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">Upload material</h1>
        <p className="mt-2 text-base text-slate-600 dark:text-slate-400">Share notes, slides or past papers with other students</p>
      </header>

      {uploaded ? <UploadDone material={uploaded} onReset={resetUpload} /> : (
        <>
          <div>
            <DropZone
              file={file}
              category={categoryForType(file?.type)}
              onFile={handleFile}
              onRemove={removeFile}
              accept=".pdf,.png,.jpg,.jpeg,.ppt,.pptx,.txt"
              hint={`${FORMATS}, up to 20 MB`}
              sending={mutation.isPending}
              refused={Boolean(fileError)}
              buttonRef={dropZoneRef}
              describedBy={fileError ? 'file-error' : undefined}
            />
            {fileError && (
              <p id="file-error" role="alert" className="mt-3 flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-300">
                <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
                <span className="min-w-0 break-words">{fileError}</span>
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
            <form className="surface rounded-3xl p-5 sm:p-7" onSubmit={(event) => handleSubmit(onSubmit, requireFile)(event)} noValidate>
              <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Details</h2>
              <fieldset disabled={mutation.isPending} className="mt-5 grid min-w-0 grid-cols-1 gap-5 md:grid-cols-2">
                <legend className="sr-only">Details about the material</legend>
                <Suggestions id="subjects" materials={library} field="subject" />
                <Suggestions id="departments" materials={library} field="department" />

                <Field id="title" label="Title" error={errors.title} className="md:col-span-2">
                  <input
                    id="title"
                    placeholder="Operating Systems unit 1 notes"
                    aria-invalid={errors.title ? true : undefined}
                    aria-describedby={errors.title ? 'title-error' : undefined}
                    className={fieldClass(errors.title)}
                    {...register('title')}
                  />
                </Field>

                <div className="md:col-span-2">
                  <p id="category-label" className="mb-2 text-sm font-medium text-slate-800 dark:text-slate-200">Category</p>
                  <Controller
                    name="category"
                    control={control}
                    render={({ field }) => (
                      <SmartRadioGroup labelledBy="category-label" options={CATEGORIES} value={field.value} onChange={field.onChange} className="lg:grid-cols-4" />
                    )}
                  />
                </div>

                <Field id="subject" label="Subject" optional>
                  <input id="subject" list="subjects" placeholder="Computer Networks" className={fieldClass()} {...register('subject')} />
                </Field>

                <Field id="semester" label="Semester" optional>
                  <select id="semester" className={fieldClass()} {...register('semester')}>
                    <option value="">No semester</option>
                    {SEMESTERS.map((semester) => <option key={semester} value={semester}>Semester {semester}</option>)}
                  </select>
                </Field>

                <Field id="department" label="Department" optional className="md:col-span-2">
                  <input id="department" list="departments" maxLength={100} placeholder="Computer Science" className={fieldClass()} {...register('department')} />
                </Field>

                <Field id="description" label="Description" optional className="md:col-span-2">
                  <textarea id="description" rows="3" placeholder="What will students find in this file?" className={fieldClass()} {...register('description')} />
                </Field>

                <Field id="tags" label="Tags" optional className="md:col-span-2">
                  <Controller
                    name="tags"
                    control={control}
                    render={({ field }) => <TagInput id="tags" tags={field.value} setTags={field.onChange} placeholder="notes, exam, revision" />}
                  />
                  <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Press Enter or comma after each tag</p>
                </Field>
              </fieldset>

              {mutation.isPending && (
                <div className="mt-6">
                  <div className="flex items-center justify-between text-sm text-slate-700 dark:text-slate-300">
                    <span role="status">{uploadProgress === 100 ? 'Finishing up…' : 'Uploading…'}</span>
                    <span className="tabular-nums">{uploadProgress}%</span>
                  </div>
                  <div
                    role="progressbar"
                    aria-label="Upload progress"
                    aria-valuenow={uploadProgress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
                  >
                    <div className="h-full origin-left bg-brand-600 transition-transform duration-200 dark:bg-brand-400" style={{ transform: `scaleX(${uploadProgress / 100})` }} />
                  </div>
                </div>
              )}

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <button type="submit" disabled={mutation.isPending} className={`${primaryButton} flex-1 disabled:cursor-not-allowed disabled:opacity-60`}>
                  {mutation.isPending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                  {mutation.isPending ? 'Uploading…' : 'Upload material'}
                </button>
                <button type="button" onClick={resetUpload} disabled={mutation.isPending} className={`${secondaryButton} disabled:cursor-not-allowed disabled:opacity-60`}>
                  Clear form
                </button>
              </div>
            </form>

            <aside aria-labelledby="aside-heading" className="min-w-0 xl:px-2 xl:pt-7">
              <div className="mb-10 hidden xl:block">
                <h2 className="mb-5 text-xl font-semibold text-slate-900 dark:text-white">In the library</h2>
                <CardPreview control={control} />
              </div>
              <h2 id="aside-heading" className="mb-5 text-xl font-semibold text-slate-900 dark:text-white">{file ? 'Preview' : 'What happens next'}</h2>
              {file ? <Preview file={file} url={previewUrl} /> : <NextSteps />}
            </aside>
          </div>
        </>
      )}
    </>
  );
};

export default UploadPage;
