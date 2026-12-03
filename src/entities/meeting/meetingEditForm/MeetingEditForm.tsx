import { useCallback, useMemo, useState } from 'react';
import { meetingSchema } from '../../../features/meeting/schema/meetingSchema';
import type { z } from 'zod';
import type { TMeeting } from '../../../features/meeting/types/currentMeeting';
import type { TMeetingParticipant } from '../../../features/meetingParticipant/types/currentMeetingParticipant';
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
import type { TNewMeeting } from '../../../features/meeting/types/newMeeting';

dayjs.extend(customParseFormat);

type MeetingEditFormProps = {
  onSubmit: (meeting: TMeeting | TNewMeeting) => void;
};

const MEETING_TYPE_OPTIONS: { value: string; label: string }[] = [
  { value: MEETING_TYPE['FMP'], label: MEETING_TYPE['FMP'] },
  { value: MEETING_TYPE['FMS'], label: MEETING_TYPE['FMS'] },
  { value: MEETING_TYPE['BOD'], label: MEETING_TYPE['BOD'] }
];

const toNativeDate = (value: unknown): Date | null => {
  if (value instanceof Date && !isNaN(value.getTime())) return value;
  if (typeof value === 'string' && value.trim() !== '') {
    const d = new Date(value);
    if (!isNaN(d.getTime())) return d;
  }
  return null;
};

const getFieldErrorFromIssues = (
  issues: z.core.$ZodIssue[],
  field: string
): string | undefined => {
  return issues.find((i) => i.path[0] === field)?.message;
};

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
  const validCompanyId = isNaN(companyId) ? undefined : companyId;
  const validMeetingId = isNaN(meetingId) ? undefined : meetingId;
  const potentialParticipants = useSelector(getPotentionalMeetingParticpants);
  const currentParticipants = useSelector(getMeetingParticipants);
  const meetingParticipants = useSelector(getChosenMeetingParticipants);
  const [validationErrors, setValidationErrors] = useState<
    Record<string, string | undefined>
  >({});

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
    if (validMeetingId) {
      dispatch(
        fetchMeetingParticipants({
          companyId: validCompanyId!,
          meetingId: validMeetingId,
          page: null
        })
      );
    }
    if (meetingType) {
      dispatch(setFormValue({ field: 'companyId', value: validCompanyId! }));
      dispatch(
        fetchPotentialMeetingParticipantsForNewMeeting({
          companyId: validCompanyId!,
          meetingType
        })
      );
    }
  }, [dispatch, meetingType, validCompanyId, validMeetingId]);

  const handleFormSubmit = () => {
    const formData: z.input<typeof meetingSchema> = {
      meetingType,
      town,
      address,
      secretaryId: secretaryId?.toString() ?? undefined,
      chairmanId: chairmanId?.toString() ?? undefined,
      companyId: validCompanyId != null ? String(validCompanyId) : undefined,
      dateOfMeeting: toNativeDate(dateOfMeeting) ?? null,
      dateOfProtocol: toNativeDate(dateOfProtocol) ?? null,
      startOfRegistration: toNativeDate(startOfRegistration) ?? null,
      endOfRegistration: toNativeDate(endOfRegistration) ?? null,
      startOfMeeting: toNativeDate(startOfMeeting) ?? null,
      endOfMeeting: toNativeDate(endOfMeeting) ?? null,
      id: validMeetingId,
      meetingParticipants: meetingParticipants.map((p) => {
        const pid = Number(p.participant.id);
        return {
          participantId: isNaN(pid) ? undefined : pid,
          isPresent: p.isPresent
        } as const;
      })
    };

    const result = meetingSchema.safeParse(formData);
    if (!result.success) {
      const issues = result.error.issues;
      setValidationErrors({
        meetingType: getFieldErrorFromIssues(issues, 'meetingType'),
        town: getFieldErrorFromIssues(issues, 'town'),
        address: getFieldErrorFromIssues(issues, 'address'),
        dateOfMeeting: getFieldErrorFromIssues(issues, 'dateOfMeeting'),
        dateOfProtocol: getFieldErrorFromIssues(issues, 'dateOfProtocol'),
        startOfRegistration: getFieldErrorFromIssues(
          issues,
          'startOfRegistration'
        ),
        endOfRegistration: getFieldErrorFromIssues(issues, 'endOfRegistration'),
        startOfMeeting: getFieldErrorFromIssues(issues, 'startOfMeeting'),
        endOfMeeting: getFieldErrorFromIssues(issues, 'endOfMeeting'),
        secretaryId: getFieldErrorFromIssues(issues, 'secretaryId'),
        chairmanId: getFieldErrorFromIssues(issues, 'chairmanId')
      });
      return;
    }

    setValidationErrors({});
    onSubmit(result.data);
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

  const isEditingExisting = Boolean(validMeetingId);

  return (
    <div className={styles.wrapper}>
      <form className={styles.edit_form}>
        <RadioSelector
          value={meetingType}
          id='meetingType'
          options={MEETING_TYPE_OPTIONS}
          row
          label='Вид собрания'
          error={!!validationErrors.meetingType}
          helpText={validationErrors.meetingType}
          onChange={(e) =>
            dispatch(
              setFormValue({ field: 'meetingType', value: e.target.value })
            )
          }
        />

        <DatePickerBasic
          value={toNativeDate(dateOfMeeting) ?? null}
          label='Дата собрания'
          errorMessage={validationErrors.dateOfMeeting}
          errorState={!!validationErrors.dateOfMeeting}
          onChange={handleDateChange('dateOfMeeting')}
        />

        <DatePickerBasic
          value={toNativeDate(dateOfProtocol) ?? null}
          label='Дата составления протокола'
          errorMessage={validationErrors.dateOfProtocol}
          errorState={!!validationErrors.dateOfProtocol}
          onChange={handleDateChange('dateOfProtocol')}
        />

        <TimePickerBasic
          value={toNativeDate(startOfRegistration) ?? null}
          label='Время начала регистрации участников собрания'
          errorMessage={validationErrors.startOfRegistration}
          errorState={!!validationErrors.startOfRegistration}
          onChange={handleTimeChange('startOfRegistration')}
        />

        <TimePickerBasic
          value={toNativeDate(endOfRegistration) ?? null}
          label='Время окончания регистрации участников собрания'
          errorMessage={validationErrors.endOfRegistration}
          errorState={!!validationErrors.endOfRegistration}
          onChange={handleTimeChange('endOfRegistration')}
        />

        <TimePickerBasic
          value={toNativeDate(startOfMeeting) ?? null}
          label='Время начала собрания'
          errorMessage={validationErrors.startOfMeeting}
          errorState={!!validationErrors.startOfMeeting}
          onChange={handleTimeChange('startOfMeeting')}
        />

        <TimePickerBasic
          value={toNativeDate(endOfMeeting) ?? null}
          label='Время завершения собрания'
          errorMessage={validationErrors.endOfMeeting}
          errorState={!!validationErrors.endOfMeeting}
          onChange={handleTimeChange('endOfMeeting')}
        />

        <FormInput
          value={town ?? ''}
          label='Город проведения собрания'
          placeholder='Введите название города'
          error={!!validationErrors.town}
          helperText={validationErrors.town}
          onChange={handleDataChange('town')}
        />

        <FormInput
          value={address ?? ''}
          label='Адрес проведения собрания'
          placeholder='Введите адрес проведения собрания'
          error={!!validationErrors.address}
          helperText={validationErrors.address}
          onChange={handleDataChange('address')}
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
                to={routeBuilders.changeChairman({
                  companyId: validCompanyId!
                })}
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
                to={routeBuilders.changeSecretary({
                  companyId: validCompanyId!
                })}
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
