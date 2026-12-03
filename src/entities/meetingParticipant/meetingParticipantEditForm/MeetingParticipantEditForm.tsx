import { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router';
import { useDispatch } from 'react-redux';
import { Preloader } from '../../../shared/ui/preloader/Preloader';
import {
  fetchPotentialMeetingParticipantsForCurrentMeeting,
  fetchPotentialMeetingParticipantsForNewMeeting,
  getIsPotentialLoading,
  getPotentionalMeetingParticpants,
  updateParticipantInPotentialList
} from '../../../features/meetingParticipant/getPotentialMeetingParticipants/potentialMeetingParticipants-slice';
import { Pageable } from '../../../shared/ui/pageable/Pageable';

import {
  addToChosenList,
  fetchMeetingParticipants,
  getChosenMeetingParticipants,
  getIsLoading,
  getMeetingParticipants,
  removeFromChosenList,
  updateParticipantInChosenList
} from '../../../features/meetingParticipant/getAllMeetingParticipants/meetingParticipants-slice';
import { useSelector, type AppDispatch } from '../../../app/store';
import styles from './MeetingParticipantEditForm.module.css';
import { NewMeetingParticipants } from '../../../widgets/newMeetingParticipant/NewMeetingParticipants';
import type { TMeetingParticipant } from '../../../features/meetingParticipant/types/currentMeetingParticipant';

type MeetingParticipantEditFormProps = {
  participantExceptions?: number[];
  meetingType?: string;
};

const EMPTY_ARRAY: number[] = [];

export const MeetingParticipantEditForm = ({
  meetingType,
  participantExceptions = EMPTY_ARRAY
}: MeetingParticipantEditFormProps) => {
  const dispatch = useDispatch<AppDispatch>();
  const params = useParams<{ companyId: string; meetingId: string }>();

  const rawCompanyId = Number(params?.companyId);
  const rawMeetingId = Number(params?.meetingId);
  const companyId = isNaN(rawCompanyId) ? undefined : rawCompanyId;
  const meetingId = isNaN(rawMeetingId) ? undefined : rawMeetingId;

  const isPotentialLoading = useSelector(getIsPotentialLoading);
  const isCurrentLoading = useSelector(getIsLoading);
  const meetingParticipants = useSelector(getMeetingParticipants);
  const potentialMeetingParticipants = useSelector(
    getPotentionalMeetingParticpants
  );
  const chosenMeetingParticipants = useSelector(getChosenMeetingParticipants);

  const [pageCurrent, setPageCurrent] = useState(
    meetingParticipants?.number != null ? meetingParticipants.number + 1 : 1
  );
  const [pagePotential, setPagePotential] = useState(
    potentialMeetingParticipants?.number != null
      ? potentialMeetingParticipants.number + 1
      : 1
  );

  useEffect(() => {
    if (meetingId && companyId) {
      dispatch(
        fetchMeetingParticipants({
          companyId,
          meetingId,
          page: pageCurrent
        })
      );
    }
  }, [dispatch, companyId, meetingId, pageCurrent]);

  useEffect(() => {
    if (meetingId && companyId) {
      dispatch(
        fetchPotentialMeetingParticipantsForCurrentMeeting({
          companyId,
          meetingId,
          page: pagePotential
        })
      );
    } else if (meetingType && companyId) {
      dispatch(
        fetchPotentialMeetingParticipantsForNewMeeting({
          companyId,
          meetingType,
          page: pagePotential
        })
      );
    }
  }, [dispatch, companyId, meetingId, pagePotential, meetingType]);

  const meetingParticipantsValues = useMemo(() => {
    return (
      meetingParticipants?.content
        ?.filter(
          (item) =>
            !participantExceptions.includes(
              typeof item.participant.id === 'number'
                ? item.participant.id
                : Number(item.participant.id)
            )
        )
        .map((item) => ({
          ...item,
          meetingId: meetingId ?? null,
          checked: true
        })) ?? []
    );
  }, [meetingParticipants, participantExceptions, meetingId]);

  const potentialMeetingParticipantsValues = useMemo(() => {
    return (
      potentialMeetingParticipants?.content
        ?.filter(
          (item) =>
            !participantExceptions.includes(
              typeof item.participant.id === 'number'
                ? item.participant.id
                : Number(item.participant.id)
            )
        )
        .map((item) => ({
          ...item,
          checked: false
        })) ?? []
    );
  }, [potentialMeetingParticipants, participantExceptions]);

  const handlePageChangeCurrent = useCallback((value: number) => {
    setPageCurrent(value);
  }, []);

  const handlePageChangePotential = useCallback((value: number) => {
    setPagePotential(value);
  }, []);

  const handleChangeChosen = useCallback(
    (value: TMeetingParticipant) => {
      const participantIndex = chosenMeetingParticipants.findIndex(
        (item) => item.participant.id === value.participant.id
      );

      if (participantIndex >= 0) {
        dispatch(
          removeFromChosenList(
            chosenMeetingParticipants[participantIndex].participant.id
          )
        );
      } else {
        dispatch(
          addToChosenList({
            ...value,
            meetingId: meetingId ?? null,
            participant: {
              ...value.participant
            }
          })
        );
      }
    },
    [chosenMeetingParticipants, dispatch, meetingId]
  );

  const handleChangePresent = useCallback(
    (value: TMeetingParticipant) => {
      const participantIndex = chosenMeetingParticipants.findIndex(
        (item) => item.participant.id === value.participant.id
      );

      const patched = { ...value, meetingId: meetingId ?? null };

      if (participantIndex >= 0) {
        dispatch(updateParticipantInChosenList(patched));
      } else {
        dispatch(updateParticipantInPotentialList(patched));
      }
    },
    [chosenMeetingParticipants, dispatch, meetingId]
  );

  return (
    <section className={styles.wraper}>
      {meetingParticipants ? (
        <div className={styles.main_section}>
          <span>Current Meeting Participants</span>
          {isCurrentLoading ? (
            <Preloader />
          ) : (
            <>
              <NewMeetingParticipants
                meetingParticipants={meetingParticipantsValues}
                onChangeChosen={handleChangeChosen}
                onChangePresent={handleChangePresent}
              />
              {meetingParticipants.totalPages > 1 && (
                <Pageable
                  count={meetingParticipants.totalPages}
                  page={pageCurrent}
                  onChange={handlePageChangeCurrent}
                  className={styles.pagable}
                />
              )}
            </>
          )}
        </div>
      ) : null}
      <div className={styles.main_section}>
        <span>Potential Meeting Participants</span>
        {isPotentialLoading ? (
          <Preloader />
        ) : (
          <>
            <NewMeetingParticipants
              meetingParticipants={potentialMeetingParticipantsValues}
              onChangeChosen={handleChangeChosen}
              onChangePresent={handleChangePresent}
            />
            {potentialMeetingParticipants?.totalPages != null &&
              potentialMeetingParticipants.totalPages > 1 && (
                <Pageable
                  count={potentialMeetingParticipants.totalPages}
                  page={pagePotential}
                  onChange={handlePageChangePotential}
                  className={styles.pagable}
                />
              )}
          </>
        )}
      </div>
    </section>
  );
};
