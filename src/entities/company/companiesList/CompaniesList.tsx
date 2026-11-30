import {
  COMPANY_TYPE,
  type CompanyTypeKey
} from '../../../shared/utils/companyTypes';
import styles from './CompaniesList.module.css';
import { Link } from 'react-router';
import { routeBuilders } from '../../../app/routes';
import { CommonCard } from '../../../shared/ui/common-card/CommonCard';
import { CommonButton } from '../../../shared/ui/common-button/CommonButton';
import type { TCompany } from '../../../features/company/types/currentCompany';

type CompaniesListProps = {
  companies: TCompany[] | null;
};

export const CompaniesList = ({ companies }: CompaniesListProps) => {
  if (!companies || companies.length === 0) {
    return <div className={styles.companies_list}>Компании не найдены</div>;
  }

  return (
    <div className={styles.companies_list}>
      {companies.map((company) => (
        <Link
          to={routeBuilders.currentCompany({ companyId: company.id })}
          key={company.id}
        >
          <CommonCard
            title='Информация о компании'
            content={{
              data: [
                { fieldLabel: 'Наименование', fieldValue: company.title },
                {
                  fieldLabel: 'Вид компании',
                  fieldValue:
                    COMPANY_TYPE[company.companyType as CompanyTypeKey] ??
                    company.companyType
                },
                { fieldLabel: 'ИНН', fieldValue: company.inn },
                { fieldLabel: 'ОГРН', fieldValue: company.registrationNumber }
              ]
            }}
          >
            <CommonButton className={styles.button}>Подробнее</CommonButton>
          </CommonCard>
        </Link>
      ))}
    </div>
  );
};
