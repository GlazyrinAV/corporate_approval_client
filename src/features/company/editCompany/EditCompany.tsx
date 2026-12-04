import { useNavigate } from 'react-router';
import { EditCompanyForm } from '../../../entities/company/companyEditForm/CompanyEditForm';
import styles from './EditCompany.module.css';
import { CommonButton } from '../../../shared/ui/common-button/CommonButton';
import type { TCompany } from '../types/currentCompany';
import { routeBuilders } from '../../../app/routes';

type EditCompanyProps = {
  currentCompany?: TCompany;
  onSubmit: (company: TCompany) => void;
};

const BACK_BUTTON_LABEL = 'Назад';

export const EditCompany = ({ currentCompany, onSubmit }: EditCompanyProps) => {
  const navigate = useNavigate();

  return (
    <section className={styles.container}>
      <div className={styles.actions}>
        <CommonButton
          aria-label={BACK_BUTTON_LABEL}
          onClick={() =>
            navigate(
              currentCompany
                ? routeBuilders.currentCompany({ companyId: currentCompany.id })
                : routeBuilders.main()
            )
          }
        >
          {BACK_BUTTON_LABEL}
        </CommonButton>
      </div>
      <div className={styles.content}>
        <EditCompanyForm currentCompany={currentCompany} onSubmit={onSubmit} />
      </div>
    </section>
  );
};
