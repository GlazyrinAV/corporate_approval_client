import { useParams } from 'react-router';
import { CurrentCompany } from '../../../entities/company/currentCompany/CurrentCompany';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch } from '../../../app/store';
import {
  fetchCompanyById,
  getCurrentCompany,
  getIsLoading,
  getError
} from './currentCompany-slice';
import { useEffect } from 'react';
import { Preloader } from '../../../shared/ui/preloader/Preloader';

const COMPANY_NOT_FOUND = 'Компания не найдена';

export const CompanyInfo = () => {
  const params = useParams<{ companyId: string }>();
  const dispatch = useDispatch<AppDispatch>();
  const currentCompany = useSelector(getCurrentCompany);
  const isLoading = useSelector(getIsLoading);
  const error = useSelector(getError);
  const companyId = Number(params?.companyId);

  useEffect(() => {
    if (!Number.isNaN(companyId)) {
      dispatch(fetchCompanyById(companyId));
    }
  }, [dispatch, companyId]);

  if (isLoading) return <Preloader />;

  if (error) return <p>{error}</p>;

  if (!currentCompany) return <p>{COMPANY_NOT_FOUND}</p>;

  return <CurrentCompany currentCompany={currentCompany} />;
};
