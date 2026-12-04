import { useDispatch, useSelector } from 'react-redux';
import { CompaniesList } from '../../../entities/company/companiesList/CompaniesList';
import styles from './Companies.module.css';
import type { AppDispatch } from '../../../app/store';
import {
  fetchCompanies,
  filterCompanies,
  getCompanies,
  getIsLoading,
  getError
} from './companies-slice';
import { useEffect, useState, useCallback } from 'react';
import { Preloader } from '../../../shared/ui/preloader/Preloader';
import { Pageable } from '../../../shared/ui/pageable/Pageable';
import { SearchBar } from '../../../widgets/searchBar/SearchBar';

const NO_RESULTS = 'Компании не найдены';

export const CompaniesInfo = () => {
  const dispatch = useDispatch<AppDispatch>();
  const companiesPageable = useSelector(getCompanies);
  const isLoading = useSelector(getIsLoading);
  const error = useSelector(getError);
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');

  const load = useCallback(
    (q: string, p: number) => {
      if (q) {
        dispatch(filterCompanies({ query: q, page: p }));
      } else {
        dispatch(fetchCompanies(p));
      }
    },
    [dispatch]
  );

  useEffect(() => {
    load(searchQuery, page);
  }, [load, searchQuery, page]);

  const handlePageChange = useCallback(
    (value: number) => {
      setPage(value);
    },
    []
  );

  const handleSearch = useCallback(
    (query: string) => {
      setSearchQuery(query);
    },
    []
  );

  return (
    <div className={styles.wrapper}>
      <div className={styles.search}>
        <SearchBar
          onSearch={handleSearch}
          onClear={() => {
            setSearchQuery('');
            setPage(1);
          }}
          queryValue={searchQuery}
        />
      </div>
      {isLoading ? (
        <Preloader />
      ) : error ? (
        <p className={styles.error}>{error}</p>
      ) : companiesPageable && companiesPageable.content.length > 0 ? (
        <section className={styles.container}>
          <CompaniesList companies={companiesPageable.content} />
          {companiesPageable.totalPages > 1 ? (
            <Pageable
              count={companiesPageable.totalPages}
              page={page}
              onChange={handlePageChange}
              className={styles.pageable}
            />
          ) : null}
        </section>
      ) : (
        <p>{NO_RESULTS}</p>
      )}
    </div>
  );
};
