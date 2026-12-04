import { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useSelector, type AppDispatch } from '../../../app/store';
import {
  fetchMeetings,
  getFormattedMeetings,
  getIsLoading,
  getMeetings,
  getError
} from './meetings-slice';

import { Preloader } from '../../../shared/ui/preloader/Preloader';
import { BasicTable, type RowData } from '../../../shared/ui/table/Table';
import { Pageable } from '../../../shared/ui/pageable/Pageable';
import styles from './MeetingsInfo.module.css';

type MeetingsInfoProps = {
  companyId: number;
  limit?: number;
  onClick?: (id: number) => void;
};

const NO_MEETINGS = 'Данные о встречах не найдены';

export const MeetingsInfo = memo(
  ({ companyId, limit, onClick }: MeetingsInfoProps) => {
    const dispatch = useDispatch<AppDispatch>();
    const formattedMeetings = useSelector(getFormattedMeetings);
    const meetings = useSelector(getMeetings);
    const isLoading = useSelector(getIsLoading);
    const error = useSelector(getError);
    const [page, setPage] = useState(1);

    const totalPages = useMemo(() => meetings?.totalPages ?? 0, [meetings]);

    useEffect(() => {
      dispatch(fetchMeetings({ companyId, page }));
    }, [dispatch, companyId, page]);

    const handlePageChange = useCallback((value: number) => {
      setPage(value);
    }, []);

    const tableData = useMemo<RowData[]>(() => {
      if (formattedMeetings.length === 0) return [];
      return formattedMeetings.map((meeting) => ({
        id: meeting.id,
        rowData: [
          { cellLabel: 'Дата собрания', cellValue: meeting.dateOfMeeting },
          { cellLabel: 'Вид собрания', cellValue: meeting.meetingType }
        ]
      }));
    }, [formattedMeetings]);

    const shouldShowPageable = useMemo(
      () => limit === undefined && totalPages > 1,
      [limit, totalPages]
    );

    return (
      <div className={styles.wrapper}>
        {isLoading ? (
          <Preloader />
        ) : error ? (
          <p className={styles.error}>{error}</p>
        ) : tableData.length > 0 ? (
          <div>
            <BasicTable
              handleClick={onClick}
              disableView={!!limit}
              sneakPeek={totalPages > 1 ? limit : 0}
              tableData={tableData}
            />
            {shouldShowPageable && (
              <Pageable
                count={totalPages}
                page={page}
                onChange={handlePageChange}
                className={styles.pageable}
              />
            )}
          </div>
        ) : (
          <p>{NO_MEETINGS}</p>
        )}
      </div>
    );
  },
  (prev, next) =>
    prev.companyId === next.companyId &&
    prev.limit === next.limit &&
    prev.onClick === next.onClick
);
