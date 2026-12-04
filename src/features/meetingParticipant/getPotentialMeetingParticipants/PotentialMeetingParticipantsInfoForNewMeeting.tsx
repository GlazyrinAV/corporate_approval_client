import { useCallback, useEffect, useState } from 'react';
import { MeetingParticipantsList } from '../../../widgets/meetingParticipantsList/MeetingParticipantsList';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch } from '../../../app/store';
import {
  fetchPotentialMeetingParticipantsForNewMeeting,
  getPotentionalMeetingParticpants
} from './potentialMeetingParticipants-slice';
import { useLocation } from 'react-router';

type PotentialMeetingParticipantsForNewMeetingInfoProps = {
  limit?: number;
  onClick?: (id: number) => void;
};

export const PotentialMeetingParticipantsInfoForNewMeeting = ({
  limit,
  onClick
}: PotentialMeetingParticipantsForNewMeetingInfoProps) => {
  const dispatch = useDispatch<AppDispatch>();
  const location = useLocation();
  const { companyId, meetingType } = location.state;
  const meetingParticipantsPageable = useSelector(
    getPotentionalMeetingParticpants
  );
  const [page, setPage] = useState(1);

  useEffect(() => {
    dispatch(
      fetchPotentialMeetingParticipantsForNewMeeting({
        companyId,
        meetingType,
        page
      })
    );
  }, [dispatch, companyId, meetingType, page]);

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
