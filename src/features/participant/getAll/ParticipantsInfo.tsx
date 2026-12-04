import { useDispatch, useSelector } from 'react-redux';
import { BasicTable, type RowData } from '../../../shared/ui/table/Table';
import type { AppDispatch } from '../../../app/store';
import {
  fetchParticipants,
  filterParticipants,
  getIsLoading,
  getParticipants
} from './participants-slice';
import { useEffect, useMemo, useCallback, useState } from 'react';
import { Preloader } from '../../../shared/ui/preloader/Preloader';
import { Pageable } from '../../../shared/ui/pageable/Pageable';
import styles from './ParticipantInfo.module.css';
import { SearchBar } from '../../../widgets/searchBar/SearchBar';

type ParticipantsInfoProps = {
  companyId: number;
  limit?: number;
  onClick?: (id: number) => void;
};

const PAGE_OFFSET = 1;

export const PartcipantsInfo = ({
  companyId,
  limit,
  onClick
}: ParticipantsInfoProps) => {
  const dispatch = useDispatch<AppDispatch>();
  const participantsPageable = useSelector(getParticipants);
  const isLoading = useSelector(getIsLoading);
  const [page, setPage] = useState(PAGE_OFFSET);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (searchQuery) {
      dispatch(
        filterParticipants({
          query: searchQuery,
          companyId,
          page
        })
      );
    } else {
      dispatch(fetchParticipants({ companyId, page }));
    }
  }, [dispatch, companyId, searchQuery, page]);

  const handlePageChange = useCallback((value: number) => {
    setPage(value);
  }, []);

  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
  }, []);

  const handleSearchClear = useCallback(() => {
    setSearchQuery('');
    setPage(PAGE_OFFSET);
  }, []);

  const tableData = useMemo((): RowData[] => {
    const content = participantsPageable?.content;
    if (!content || content.length === 0) return [];

    return content.map((participant) => ({
      id: participant.id,
      rowData: [
        { cellLabel: 'Имя участника', cellValue: participant.name },
        { cellLabel: 'Доля участника', cellValue: participant.share }
      ]
    }));
  }, [participantsPageable]);

  const hasPagination =
    participantsPageable && participantsPageable.totalPages > 1;
  const showPagination = limit === undefined && hasPagination;

  return (
    <div className={styles.wrapper}>
      {!limit && (
        <div className={styles.search}>
          <SearchBar
            onSearch={handleSearch}
            onClear={handleSearchClear}
            queryValue={searchQuery}
            placeholder='Найти по имени'
          />
        </div>
      )}
      {isLoading ? (
        <Preloader />
      ) : participantsPageable ? (
        <div>
          <BasicTable
            handleClick={onClick}
            disableView={!!limit}
            sneakPeek={hasPagination ? (limit ?? 0) : 0}
            tableData={tableData}
          />
          {showPagination && (
            <Pageable
              count={participantsPageable.totalPages}
              page={page}
              onChange={handlePageChange}
              className={styles.pageable}
            />
          )}
        </div>
      ) : (
        <p className={styles.empty}>Данные об участниках не найдены</p>
      )}
    </div>
  );
};
