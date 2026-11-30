import { FormInput } from '../../../shared/ui/input/FormInput';
import styles from './CompanyEditForm.module.css';
import { CommonButton } from '../../../shared/ui/common-button/CommonButton';
import { RadioSelector } from '../../../shared/ui/radio-selector/RadioSelector';
import { Switcher } from '../../../shared/ui/switcher/Switcher';
import type { TCompany } from '../../../features/company/types/currentCompany';
import type { CompanyTypeKey } from '../../../shared/utils/companyTypes';
import { Controller, useForm } from 'react-hook-form';
import { companySchema } from '../../../features/company/schema/companySchema';
import { zodResolver } from '@hookform/resolvers/zod';
import type { z } from 'zod';

type CompanyEditFormProps = {
  currentCompany?: TCompany;
  onSubmit: (company: TCompany) => void;
};

type FormValues = z.infer<typeof companySchema>;

const COMPANY_TYPE_OPTIONS: { value: CompanyTypeKey; label: string }[] = [
  { value: 'LLC', label: 'ООО' },
  { value: 'JSC', label: 'АО' }
];

export const EditCompanyForm = ({
  currentCompany,
  onSubmit
}: CompanyEditFormProps) => {
  const { handleSubmit, control } = useForm<FormValues>({
    resolver: zodResolver(companySchema),
    defaultValues: {
      title: currentCompany?.title ?? '',
      inn: currentCompany?.inn ?? '',
      registrationNumber: currentCompany?.registrationNumber ?? '',
      companyType: currentCompany?.companyType,
      hasBoardOfDirectors: currentCompany?.hasBoardOfDirectors ?? false
    }
  });

  const submit = (data: FormValues) => {
    onSubmit({
      ...data,
      id: currentCompany?.id
    } as TCompany);
  };

  return (
    <form className={styles.edit_form}>
      <Controller
        name='title'
        control={control}
        defaultValue=''
        render={({ field, fieldState: { error } }) => (
          <FormInput
            {...field}
            label='Название компании'
            placeholder='Введите название компании'
            error={!!error}
            helpText={error?.message}
          />
        )}
      />
      <Controller
        name='inn'
        control={control}
        defaultValue=''
        render={({ field, fieldState: { error } }) => (
          <FormInput
            {...field}
            label='ИНН'
            placeholder='Введите ИНН'
            error={!!error}
            helpText={error?.message}
          />
        )}
      />
      <Controller
        name='registrationNumber'
        control={control}
        defaultValue=''
        render={({ field, fieldState: { error } }) => (
          <FormInput
            {...field}
            label='ОГРН'
            placeholder='Введите ОГРН'
            error={!!error}
            helpText={error?.message}
          />
        )}
      />
      <Controller
        name='hasBoardOfDirectors'
        control={control}
        defaultValue={false}
        render={({ field }) => (
          <div className={styles.board_switcher}>
            <Switcher {...field} label='Совет директоров' />
          </div>
        )}
      />
      <Controller
        name='companyType'
        control={control}
        defaultValue={undefined}
        render={({ field, fieldState: { error } }) => (
          <RadioSelector
            {...field}
            id='CompanyOrganizationForm'
            options={COMPANY_TYPE_OPTIONS}
            row
            label='Организационная форма'
            error={!!error}
            helpText={error?.message}
          />
        )}
      />

      <CommonButton color='secondary' onClick={handleSubmit(submit)}>
        Сохранить компанию
      </CommonButton>
    </form>
  );
};
