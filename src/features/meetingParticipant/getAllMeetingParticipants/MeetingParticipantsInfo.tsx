import { useEffect, useState, useMemo } from 'react';
import { useDispatch } from 'react-redux';
import { useSelector, type AppDispatch } from '../../../app/store';
import { Preloader } from '../../../shared/ui/preloader/Preloader';
import { BasicTable, type RowData } from '../../../shared/ui/table/Table';
import { Pageable } from '../../../shared/ui/pageable/Pageable';
import styles from './MeetingParticipantsInfo.module.css';
import {
  fetchMeetingParticipants,
  getIsLoading,
  getMeetingParticipants
} from './meetingParticipants-slice';
import {
  fetchMeetingById,
  getCurrentMeeting
} from '../../meeting/getMeeting/currentMeeting-slice';

type MeetingParticipantsInfoProps = {
  companyId: number;
  meetingId: number;
  limit?: number;
  onClick?: (id: number) => void;
};

const NO_PARTICIPANTS = 'Данные об участниках встречи не найдены';

const getRole = (
  participantId: number,
  meeting: { chairmanId?: string; secretaryId?: string } | null
): string => {
  if (meeting && participantId === Number(meeting.chairmanId)) {
    return 'Председатель';
  }
  if (meeting && participantId === Number(meeting.secretaryId)) {
    return 'Секретарь';
  }
  return 'Участник';
};

export const MeetingParticipantsInfo = ({
  companyId,
  meetingId,
  limit,
  onClick
}: MeetingParticipantsInfoProps) => {
  const dispatch = useDispatch<AppDispatch>();
  const isLoading = useSelector(getIsLoading);
  const meetingParticipantsPageable = useSelector(getMeetingParticipants);
  const [page, setPage] = useState(1);
  const meeting = useSelector(getCurrentMeeting);

  useEffect(() => {
    if (meetingId) {
      dispatch(fetchMeetingById({ companyId, meetingId }));
    }
    dispatch(fetchMeetingParticipants({ companyId, meetingId, page }));
  }, [companyId, meetingId, page, dispatch]);

  const tableData = useMemo<RowData[]>(() => {
    const content = meetingParticipantsPageable?.content;
    if (!content || content.length === 0) return [];

    return content
      .map((item) => ({
        id: item.participant.id,
        rowData: [
          {
            cellLabel: 'Роль участника',
            cellValue: getRole(item.id, meeting)
          },
          {
            cellLabel: 'Имя участника',
            cellValue: item.participant.name
          },
          {
            cellLabel: 'Доля участника',
            cellValue: item.participant.share
          }
        ]
      }))
      .toSorted((a, b) => {
        const nameA = a.rowData.find(
          (r) => r.cellLabel === 'Роль участника'
        )!.cellValue;
        const nameB = b.rowData.find(
          (r) => r.cellLabel === 'Роль участника'
        )!.cellValue;
        return String(nameA).localeCompare(String(nameB), 'ru');
      });
  }, [meetingParticipantsPageable, meeting]);

  const shouldShowPageable =
    limit === undefined &&
    meetingParticipantsPageable?.totalPages !== undefined &&
    meetingParticipantsPageable.totalPages > 1;

  return (
    <div className={styles.wrapper}>
      {isLoading ? (
        <Preloader />
      ) : tableData.length > 0 ? (
        <div>
          <BasicTable
            handleClick={onClick}
            disableView={!!limit}
            sneakPeek={
              limit > meetingParticipantsPageable!.totalPages ? 0 : limit
            }
            tableData={tableData}
          />
          {shouldShowPageable && (
            <Pageable
              count={meetingParticipantsPageable!.totalPages}
              page={page}
              onChange={setPage}
              className={styles.pageable}
            />
          )}
        </div>
      ) : (
        <p>{NO_PARTICIPANTS}</p>
      )}
    </div>
  );
};
