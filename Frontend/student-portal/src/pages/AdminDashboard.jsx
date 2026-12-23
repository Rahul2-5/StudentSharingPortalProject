import React, { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../api/axios';
import Accounts from '../components/admin/Accounts';
import DeskHeader from '../components/admin/DeskHeader';
import LibrarySummary from '../components/admin/LibrarySummary';
import UploadsDesk from '../components/admin/UploadsDesk';
import useModeration, { UPLOADS_KEY } from '../components/admin/useModeration';
import { useAddressFilters, useVisit } from '../hooks/useAddressFilters';
import usePageTitle from '../hooks/usePageTitle';

const NONE = [];
const STATUSES = ['PENDING', 'APPROVED', 'REJECTED'];
const TAB_LABELS = { PENDING: 'Pending', APPROVED: 'Approved', REJECTED: 'Rejected' };

const list = (address) => async () => {
  const { data } = await api.get(address);
  return Array.isArray(data) ? data : [];
};

const AdminView = () => {
  usePageTitle('Admin');
  const [params, update] = useAddressFilters();
  const status = STATUSES.includes(params.get('status')) ? params.get('status') : 'PENDING';
  const uploadsQuery = useQuery({ queryKey: UPLOADS_KEY, queryFn: list('/api/admin/materials') });
  const accountsQuery = useQuery({ queryKey: ['admin-users'], queryFn: list('/api/admin/materials/users') });
  const moderation = useModeration();

  const uploads = uploadsQuery.data || NONE;
  const byStatus = useMemo(() => {
    const groups = { PENDING: [], APPROVED: [], REJECTED: [] };
    uploads.forEach((item) => (groups[item.status] || groups.PENDING).push(item));
    groups.PENDING.sort((a, b) => new Date(a.uploadedAt || 0) - new Date(b.uploadedAt || 0));
    return groups;
  }, [uploads]);

  return (
    <>
      <DeskHeader
        waiting={byStatus.PENDING}
        tabs={STATUSES.map((value) => ({ value, label: TAB_LABELS[value], count: uploadsQuery.data ? byStatus[value].length : undefined }))}
        status={status}
        onStatus={(value) => update({ status: value === 'PENDING' ? '' : value })}
        ready={Boolean(uploadsQuery.data)}
        failed={uploadsQuery.isError}
      />
      <UploadsDesk uploads={uploads} query={uploadsQuery} status={status} params={params} update={update} moderation={moderation} />
      <LibrarySummary library={byStatus.APPROVED} accounts={accountsQuery.data ? accountsQuery.data.length : null} isLoading={uploadsQuery.isLoading} isError={uploadsQuery.isError} />
      <Accounts query={accountsQuery} uploads={uploadsQuery.data} />
    </>
  );
};

/** Starts over when a link leads back here, so the search box follows the address. */
const AdminDashboard = () => <AdminView key={useVisit()} />;

export default AdminDashboard;
