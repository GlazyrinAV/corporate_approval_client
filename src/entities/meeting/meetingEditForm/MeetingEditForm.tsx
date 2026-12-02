import { useCallback, useMemo } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { meetingSchema } from '../../../features/meeting/schema/meetingSchema';
import type { TMeeting } from '../../../features/meeting/types/currentMeeting';
import type { TMeetingParticipant } from '../../../features/meetingParticipant/types/currentMeetingParticipant';
import { Controller, useForm } from 'react-hook-form';
import styles from './MeetingEditForm.module.css';
import { CommonButton } from '../../../shared/ui/common-button/CommonButton';
import { MEETING_TYPE } from '../../../shared/utils/meetingTypes';
import { RadioSelector } from '../../../shared/ui/radio-selector/RadioSelector';
import { DatePickerBasic } from '../../../shared/ui/date-picker/DatePickerBasic';
import { FormInput } from '../../../shared/ui/input/FormInput';
import { TimePickerBasic } from '../../../shared/ui/time-picker/TimePickerBasic';
import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import { useDispatch, useSelector } from 'react-redux';
import {
  getForm,
  setFormValue
} from '../../../features/meeting/editMeeting/EditMeeting-slice';
import { useEffect } from 'react';
import {
  fetchPotentialMeetingParticipantsForNewMeeting,
  getPotentionalMeetingParticpants
} from '../../../features/meetingParticipant/getPotentialMeetingParticipants/potentialMeetingParticipants-slice';
import type { AppDispatch } from '../../../app/store';
import { Link, useParams } from 'react-router';
import { MeetingParticipantEditForm } from '../../meetingParticipant/meetingParticipantEditForm/MeetingParticipantEditForm';
import {
  fetchMeetingParticipants,
  getChosenMeetingParticipants,
  getMeetingParticipants
} from '../../../features/meetingParticipant/getAllMeetingParticipants/meetingParticipants-slice';
import { routeBuilders } from '../../../app/routes';

dayjs.extend(customParseFormat);

type MeetingEditFormProps = {
  onSubmit: (meeting: TMeeting) => void;
};

const MEETING_TYPE_OPTIONS: { value: string; label: string }[] = [
  { value: MEETING_TYPE['FMP'], label: MEETING_TYPE['FMP'] },
  { value: MEETING_TYPE['FMS'], label: MEETING_TYPE['FMS'] },
  { value: MEETING_TYPE['BOD'], label: MEETING_TYPE['BOD'] }
];

const findParticipant = (
  id: string | undefined,
  currentParticipants: ReturnType<typeof getMeetingParticipants>,
  potentialParticipants: ReturnType<typeof getPotentionalMeetingParticpants>
): TMeetingParticipant | undefined => {
  if (!id) return undefined;
  const numericId = Number(id);
  return (
    currentParticipants?.content?.find(
      (p) => p.id === numericId || p.participant.id === numericId
    ) ??
    potentialParticipants?.content?.find(
      (p) => p.id === numericId || p.participant.id === numericId
    )
  );
};

export const MeetingEditForm = ({ onSubmit }: MeetingEditFormProps) => {
  const { form } = useSelector(getForm);
  const {
    meetingType,
    dateOfMeeting,
    dateOfProtocol,
    startOfRegistration,
    endOfRegistration,
    startOfMeeting,
    endOfMeeting,
    town,
    address,
    secretaryId,
    chairmanId
  } = form;
  const dispatch = useDispatch<AppDispatch>();
  const params = useParams<{ companyId: string; meetingId: string }>();
  const companyId = Number(params.companyId);
  const meetingId = Number(params.meetingId);
  const potentialParticipants = useSelector(getPotentionalMeetingParticpants);
  const currentParticipants = useSelector(getMeetingParticipants);
  const meetingParticipants = useSelector(getChosenMeetingParticipants);

  const secretary = useMemo(
    () =>
      findParticipant(secretaryId, currentParticipants, potentialParticipants),
    [secretaryId, currentParticipants, potentialParticipants]
  );

  const chairman = useMemo(
    () =>
      findParticipant(chairmanId, currentParticipants, potentialParticipants),
    [chairmanId, currentParticipants, potentialParticipants]
  );

  useEffect(() => {
    if (meetingId) {
      dispatch(
        fetchMeetingParticipants({
          companyId,
          meetingId,
          page: null
        })
      );
    }
    if (meetingType) {
      dispatch(setFormValue({ field: 'companyId', value: companyId }));
      dispatch(
        fetchPotentialMeetingParticipantsForNewMeeting({
          companyId,
          meetingType
        })
      );
    }
  }, [dispatch, meetingType, companyId, meetingId]);

  const { control } = useForm({
    resolver: zodResolver(meetingSchema),
    mode: 'onSubmit',
    values: {
      ...form,
      companyId: String(companyId),
      dateOfMeeting: dateOfMeeting ? dayjs(dateOfMeeting).toDate() : null,
      dateOfProtocol: dateOfProtocol ? dayjs(dateOfProtocol).toDate() : null,
      startOfRegistration: startOfRegistration
        ? dayjs(startOfRegistration).toDate()
        : null,
      endOfRegistration: endOfRegistration
        ? dayjs(endOfRegistration).toDate()
        : null,
      startOfMeeting: startOfMeeting ? dayjs(startOfMeeting).toDate() : null,
      endOfMeeting: endOfMeeting ? dayjs(endOfMeeting).toDate() : null,
      secretaryId: secretaryId ?? undefined,
      chairmanId: chairmanId ?? undefined,
      meetingParticipants: meetingParticipants.map((p) => ({
        participantId: p.participant.id,
        isPresent: p.isPresent
      }))
    }
  });

  const handleFormSubmit = () => {
    const meetingParticipantsData = meetingParticipants.map((p) => ({
      participantId: p.participant.id,
      isPresent: p.isPresent
    }));

    const formData: Record<string, unknown> = {
      ...form,
      id: meetingId ?? null,
      companyId: String(companyId),
      dateOfMeeting: dateOfMeeting ? dayjs(dateOfMeeting).toDate() : null,
      dateOfProtocol: dateOfProtocol ? dayjs(dateOfProtocol).toDate() : null,
      startOfRegistration: startOfRegistration
        ? dayjs(startOfRegistration).toDate()
        : null,
      endOfRegistration: endOfRegistration
        ? dayjs(endOfRegistration).toDate()
        : null,
      startOfMeeting: startOfMeeting ? dayjs(startOfMeeting).toDate() : null,
      endOfMeeting: endOfMeeting ? dayjs(endOfMeeting).toDate() : null,
      secretaryId: secretaryId?.toString() ?? undefined,
      chairmanId: chairmanId?.toString() ?? undefined,
      meetingParticipants: meetingParticipantsData
    };

    const result = meetingSchema.safeParse(formData);
    if (!result.success) {
      return;
    }

    onSubmit({ ...result.data } as TMeeting);
  };

  const handleDataChange =
    (field: keyof Omit<TMeeting, 'id'>) =>
    (e: React.ChangeEvent<HTMLInputElement>) => {
      dispatch(
        setFormValue({
          field,
          value: e.target.value
        })
      );
    };

  const handleDateChange =
    (field: keyof Omit<TMeeting, 'id'>) => (date: Date | null) => {
      if (!date) return;
      dispatch(
        setFormValue({
          field,
          value: dayjs(date).toISOString()
        })
      );
    };

  const handleTimeChange =
    (field: keyof Omit<TMeeting, 'id'>) => (date: Date | null) => {
      if (!date) return;
      dispatch(
        setFormValue({
          field,
          value: dayjs(date).toISOString()
        })
      );
    };

  const getParticipantExceptions = useCallback((): number[] => {
    const exceptions: number[] = [];
    if (chairmanId) exceptions.push(Number(chairmanId));
    if (secretaryId) exceptions.push(Number(secretaryId));
    return exceptions;
  }, [chairmanId, secretaryId]);

  const isEditingExisting = Boolean(meetingId);

  return (
    <div className={styles.wrapper}>
      <form className={styles.edit_form}>
        <Controller
          name='meetingType'
          control={control}
          defaultValue={meetingType}
          render={({ field, fieldState: { error } }) => (
            <RadioSelector
              {...field}
              id='meetingType'
              options={MEETING_TYPE_OPTIONS}
              row
              label='Вид собрания'
              error={!!error}
              helpText={error?.message}
              onChange={(e) =>
                dispatch(
                  setFormValue({ field: 'meetingType', value: e.target.value })
                )
              }
            />
          )}
        />

        <Controller
          name='dateOfMeeting'
          control={control}
          render={({ field, fieldState: { error } }) => (
            <DatePickerBasic
              {...field}
              value={dateOfMeeting}
              label='Дата собрания'
              errorMessage={error?.message}
              errorState={!!error}
              onChange={handleDateChange('dateOfMeeting')}
            />
          )}
        />

        <Controller
          name='dateOfProtocol'
          control={control}
          render={({ field, fieldState: { error } }) => (
            <DatePickerBasic
              {...field}
              value={dateOfProtocol}
              label='Дата составления протокола'
              errorMessage={error?.message}
              errorState={!!error}
              onChange={handleDateChange('dateOfProtocol')}
            />
          )}
        />

        <Controller
          name='startOfRegistration'
          control={control}
          render={({ field, fieldState: { error } }) => (
            <TimePickerBasic
              {...field}
              value={startOfRegistration}
              label='Время начала регистрации участников собрания'
              errorMessage={error?.message}
              errorState={!!error}
              onChange={handleTimeChange('startOfRegistration')}
            />
          )}
        />

        <Controller
          name='endOfRegistration'
          control={control}
          render={({ field, fieldState: { error } }) => (
            <TimePickerBasic
              {...field}
              value={endOfRegistration}
              label='Время окончания регистрации участников собрания'
              errorMessage={error?.message}
              errorState={!!error}
              onChange={handleTimeChange('endOfRegistration')}
            />
          )}
        />

        <Controller
          name='startOfMeeting'
          control={control}
          render={({ field, fieldState: { error } }) => (
            <TimePickerBasic
              {...field}
              value={startOfMeeting}
              label='Время начала собрания'
              errorMessage={error?.message}
              errorState={!!error}
              onChange={handleTimeChange('startOfMeeting')}
            />
          )}
        />

        <Controller
          name='endOfMeeting'
          control={control}
          render={({ field, fieldState: { error } }) => (
            <TimePickerBasic
              {...field}
              value={endOfMeeting}
              label='Время завершения собрания'
              errorMessage={error?.message}
              errorState={!!error}
              onChange={handleTimeChange('endOfMeeting')}
            />
          )}
        />

        <Controller
          name='town'
          control={control}
          render={({ field, fieldState: { error } }) => (
            <FormInput
              {...field}
              value={town ?? ''}
              label='Город проведения собрания'
              placeholder='Введите название города'
              error={!!error}
              helpText={error?.message}
              onChange={handleDataChange('town')}
            />
          )}
        />

        <Controller
          name='address'
          control={control}
          render={({ field, fieldState: { error } }) => (
            <FormInput
              {...field}
              value={address ?? ''}
              label='Адрес проведения собрания'
              placeholder='Введите адрес проведения собрания'
              error={!!error}
              helpText={error?.message}
              onChange={handleDataChange('address')}
            />
          )}
        />

        <div className={styles.participants_info}>
          <div className={styles.information}>
            <span className={styles.label}>Председатель собрания:</span>
            {meetingType && (
              <span className={styles.value}>
                {chairman?.participant.name ?? <p>Председатель не выбран</p>}
              </span>
            )}
            {meetingType ? (
              <Link
                className={styles.action}
                to={routeBuilders.changeChairman({ companyId })}
                state={{
                  meetingType,
                  companyId,
                  meetingId: meetingId ?? null
                }}
              >
                <CommonButton>Изменить председателя</CommonButton>
              </Link>
            ) : (
              <span className={styles.error}>
                Для изменения необходимо выбрать вид собрания
              </span>
            )}
          </div>

          <div className={styles.information}>
            <span className={styles.label}>Секретарь собрания:</span>
            {meetingType && (
              <span className={styles.value}>
                {secretary?.participant.name ?? <p>Секретарь не выбран</p>}
              </span>
            )}
            {meetingType ? (
              <Link
                className={styles.action}
                to={routeBuilders.changeSecretary({ companyId })}
                state={{
                  meetingType,
                  companyId,
                  meetingId: meetingId ?? null
                }}
              >
                <CommonButton>Изменить секретаря</CommonButton>
              </Link>
            ) : (
              <span className={styles.error}>
                Для изменения необходимо выбрать вид собрания
              </span>
            )}
          </div>
        </div>

        <CommonButton color='secondary' onClick={handleFormSubmit}>
          Сохранить собрание
        </CommonButton>
      </form>

      {!isEditingExisting && (
        <div className={styles.second_colomn}>
          <MeetingParticipantEditForm
            meetingType={meetingType}
            participantExceptions={getParticipantExceptions()}
          />
        </div>
      )}
    </div>
  );
};
