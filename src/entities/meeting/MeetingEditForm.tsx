import { useCallback, useMemo } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { meetingSchema } from '../../features/meeting/schema/meetingSchema';
import type { TMeeting } from '../../features/meeting/types/currentMeeting';
import type { TMeetingParticipant } from '../../features/meetingParticipant/types/currentMeetingParticipant';
import { Controller, useForm } from 'react-hook-form';
import styles from './MeetingEditForm.module.css';
import { CommonButton } from '../../shared/ui/common-button/CommonButton';
import { MEETING_TYPE } from '../../shared/utils/meetingTypes';
import { RadioSelector } from '../../shared/ui/radio-selector/RadioSelector';
import { DatePickerBasic } from '../../shared/ui/date-picker/DatePickerBasic';
import { FormInput } from '../../shared/ui/input/FormInput';
import { TimePickerBasic } from '../../shared/ui/time-picker/TimePickerBasic';
import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import { useDispatch, useSelector } from 'react-redux';
import {
  getForm,
  setFormValue
} from '../../features/meeting/editMeeting/EditMeeting-slice';
import { useEffect } from 'react';
import {
  fetchPotentialMeetingParticipantsForNewMeeting,
  getPotentionalMeetingParticpants
} from '../../features/meetingParticipant/getPotentialMeetingParticipants/potentialMeetingParticipants-slice';
import type { AppDispatch } from '../../app/store';
import { Link, useParams } from 'react-router';
import { MeetingParticipantEditForm } from '../meetingParticipant/meetingParticipantEditForm/MeetingParticipantEditForm';
import {
  fetchMeetingParticipants,
  getChosenMeetingParticipants,
  getMeetingParticipants
} from '../../features/meetingParticipant/getAllMeetingParticipants/meetingParticipants-slice';

dayjs.extend(customParseFormat);

type MeetingEditFormProps = {
  currentMeeting?: TMeeting;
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

export const MeetingEditForm = ({
  currentMeeting,
  onSubmit
}: MeetingEditFormProps) => {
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
  const params = useParams<{ companyId: string }>();
  const companyId = Number(params.companyId);
  const potentialParticipants = useSelector(getPotentionalMeetingParticpants);
  const currentParticipants = useSelector(getMeetingParticipants);
  const meetingParticipants = useSelector(getChosenMeetingParticipants);

  const secretary = useMemo(
    () =>
      findParticipant(
        currentMeeting?.secretaryId ?? secretaryId,
        currentParticipants,
        potentialParticipants
      ),
    [
      currentMeeting?.secretaryId,
      secretaryId,
      currentParticipants,
      potentialParticipants
    ]
  );

  const chairman = useMemo(
    () =>
      findParticipant(
        currentMeeting?.chairmanId ?? chairmanId,
        currentParticipants,
        potentialParticipants
      ),
    [
      currentMeeting?.chairmanId,
      chairmanId,
      currentParticipants,
      potentialParticipants
    ]
  );

  useEffect(() => {
    if (currentMeeting) {
      dispatch(
        fetchMeetingParticipants({
          companyId,
          meetingId: currentMeeting.id,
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch, meetingType, currentMeeting?.id, companyId]);

  const { handleSubmit, control } = useForm({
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

  const submit = (data: TMeeting) => {
    onSubmit({ ...data, id: currentMeeting?.id });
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

  const isEditingExisting = Boolean(currentMeeting);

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
            />
          )}
        />

        <div className={styles.information}>
          <span>Председатель собрания:</span>
          <span>{chairman?.participant.name ?? 'Председатель не выбран'}</span>
          {meetingType ? (
            <Link
              to={`/company/${companyId}/meetings/new/chairman`}
              state={{
                meetingType,
                companyId,
                meetingId: currentMeeting?.id ?? null
              }}
            >
              <CommonButton>Изменить председателя</CommonButton>
            </Link>
          ) : (
            'Необходимо выбрать вид собрания'
          )}
        </div>

        <div className={styles.information}>
          <span>Секретарь собрания:</span>
          <span>{secretary?.participant.name ?? 'Секретарь не выбран'}</span>
          {meetingType ? (
            <Link
              to={`/company/${companyId}/meetings/new/secretary`}
              state={{
                meetingType,
                companyId,
                meetingId: currentMeeting?.id ?? null
              }}
            >
              <CommonButton>Изменить секретаря</CommonButton>
            </Link>
          ) : (
            'Необходимо выбрать вид собрания'
          )}
        </div>

        <CommonButton color='secondary' onClick={handleSubmit(submit)}>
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
