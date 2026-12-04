import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch } from '../../../app/store';
import { useCallback, useEffect, useState } from 'react';

import {
  fetchPotentialMeetingParticipantsForCurrentMeeting,
  getPotentionalMeetingParticpants
} from './potentialMeetingParticipants-slice';
import { MeetingParticipantsList } from '../../../widgets/meetingParticipantsList/MeetingParticipantsList';

type PotentialMeetingParticipantsForCurrentMeetingInfoProps = {
  companyId: number;
  meetingId: number;
  limit?: number;
  onClick?: (id: number) => void;
};

export const PotentialMeetingParticipantsForCurrentMeetingInfo = ({
  companyId,
  meetingId,
  limit,
  onClick
}: PotentialMeetingParticipantsForCurrentMeetingInfoProps) => {
  const dispatch = useDispatch<AppDispatch>();
  const meetingParticipantsPageable = useSelector(
    getPotentionalMeetingParticpants
  );
  const [page, setPage] = useState(1);

  useEffect(() => {
    dispatch(
      fetchPotentialMeetingParticipantsForCurrentMeeting({
        companyId,
        meetingId,
        page
      })
    );
  }, [dispatch, companyId, meetingId, page]);

  const handlePageChange = useCallback(
    (value: number) => setPage(value),
    []
  );

  return (
    <MeetingParticipantsList
      page={page}
      limit={limit}
      meetingParticipantsPageable={meetingParticipantsPageable}
      onClick={onClick}
      onPageChange={handlePageChange}
    />
  );
};
