import { useMemo } from 'react';
import { Controller, useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { TParticipant } from '../../../features/participant/types/currentParticipant';
import { participantSchema } from '../../../features/participant/schema/participantSchema';
import { FormInput } from '../../../shared/ui/input/FormInput';
import styles from './ParticipantEditForm.module.css';
import { CommonButton } from '../../../shared/ui/common-button/CommonButton';
import { RadioSelector } from '../../../shared/ui/radio-selector/RadioSelector';
import { Switcher } from '../../../shared/ui/switcher/Switcher';
import { DatePickerBasic } from '../../../shared/ui/date-picker/DatePickerBasic';
import { PARTICIPANT_TYPE } from '../../../shared/utils/participantTypes';
import type { z } from 'zod';
import type { TNewParticipant } from '../../../features/participant/types/newParticipant';
import { toNativeDate } from '../../../shared/utils/dateFormatter';

type ParticipantFormValues = z.infer<typeof participantSchema>;

type ParticipantEditFormProps = {
  currentParticipant?: TParticipant;
  companyId: number;
  onSubmit: (participant: TParticipant | TNewParticipant) => void;
};

export const EditParticipantForm = ({
  currentParticipant,
  onSubmit,
  companyId
}: ParticipantEditFormProps) => {
  const { handleSubmit, control, register } = useForm<ParticipantFormValues>({
    resolver: zodResolver(participantSchema),
    defaultValues: {
      name: currentParticipant?.name ?? undefined,
      dateOfBirth: toNativeDate(currentParticipant?.dateOfBirth),
      idDocument: currentParticipant?.idDocument ?? undefined,
      idDocumentData: currentParticipant?.idDocumentData ?? undefined,
      registrationAddress: currentParticipant?.registrationAddress ?? undefined,
      nominalShare: currentParticipant?.nominalShare.toString() ?? undefined,
      share: currentParticipant?.share.toString() ?? undefined,
      participantType: currentParticipant?.participantType ?? null,
      isActive: currentParticipant?.isActive ?? true
    }
  });

  const participantTypeOptions = useMemo(
    () => [
      { value: PARTICIPANT_TYPE['OWNER'], label: 'Собственник' },
      {
        value: PARTICIPANT_TYPE['MEMBER_OF_BOARD'],
        label: 'Член совета директоров'
      }
    ],
    []
  );

  const submit: SubmitHandler<ParticipantFormValues> = (data) => {
    onSubmit({
      ...data,
      id: currentParticipant?.id ?? undefined
    });
  };

  return (
    <form className={styles.edit_form}>
      <Controller
        name='name'
        control={control}
        render={({ field, fieldState: { error } }) => (
          <FormInput
            {...field}
            label='ФИО участника'
            placeholder='Введите ФИО участника'
            error={!!error}
            helpText={error?.message}
          />
        )}
      />

      <Controller
        name='dateOfBirth'
        control={control}
        render={({ field, fieldState: { error } }) => (
          <DatePickerBasic
            {...field}
            value={field.value ?? null}
            label='Дата рождения'
            errorMessage={error?.message}
            errorState={!!error}
            disableFuture
          />
        )}
      />

      <Controller
        name='idDocument'
        control={control}
        render={({ field, fieldState: { error } }) => (
          <FormInput
            {...field}
            label='Вид документа удостоверяющего личность'
            placeholder='Введите вид документа удостоверяющего личность'
            error={!!error}
            helpText={error?.message}
          />
        )}
      />

      <Controller
        name='idDocumentData'
        control={control}
        render={({ field, fieldState: { error } }) => (
          <FormInput
            {...field}
            label='Реквизиты документа удостоверяющего личность'
            placeholder='Введите реквизиты документа удостоверяющего личность'
            error={!!error}
            helpText={error?.message}
          />
        )}
      />

      <Controller
        name='registrationAddress'
        control={control}
        render={({ field, fieldState: { error } }) => (
          <FormInput
            {...field}
            label='Адрес регистрации'
            placeholder='Введите адрес регистрации'
            error={!!error}
            helpText={error?.message}
          />
        )}
      />

      <Controller
        name='nominalShare'
        control={control}
        render={({ field, fieldState: { error } }) => (
          <FormInput
            {...field}
            type='number'
            label='Номинальная доля'
            placeholder='Введите номинальную долю'
            error={!!error}
            helpText={error?.message}
          />
        )}
      />

      <Controller
        name='share'
        control={control}
        render={({ field, fieldState: { error } }) => (
          <FormInput
            {...field}
            type='number'
            label='Доля'
            placeholder='Введите долю'
            error={!!error}
            helpText={error?.message}
          />
        )}
      />

      <Controller
        name='participantType'
        control={control}
        render={({ field, fieldState: { error } }) => (
          <RadioSelector
            {...field}
            id='participantType'
            options={participantTypeOptions}
            row
            label='Вид участника'
            error={!!error}
            helpText={error?.message}
          />
        )}
      />

      <Controller
        name='isActive'
        control={control}
        render={({ field }) => (
          <Switcher {...field} label='Активный участник' />
        )}
      />

      <input
        type='hidden'
        {...register('companyId')}
        value={String(companyId)}
      />

      <CommonButton color='secondary' onClick={handleSubmit(submit)}>
        Сохранить участника
      </CommonButton>
    </form>
  );
};
