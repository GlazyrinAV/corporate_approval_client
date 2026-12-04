import dayjs from 'dayjs';
import { useMemo } from 'react';
import { CommonCard } from '../../../shared/ui/common-card/CommonCard';
import type { TMeeting } from '../types/currentMeeting';

const formatTime = (value: Date | undefined): string => {
  if (!value) return '-';
  const d = dayjs(value, 'HH:mm:ss.SSS');
  return d.isValid() ? d.format('HH:mm') : '-';
};

const formatDate = (value: Date | undefined): string => {
  if (!value) return '-';
  const d = dayjs(value);
  return d.isValid() ? d.format('DD-MM-YYYY') : '-';
};

type MeetingInfoProps = {
  meeting: TMeeting;
};

export const MeetingInfo = ({ meeting }: MeetingInfoProps) => {
  const data = useMemo(
    () => [
      { fieldLabel: 'ID встречи', fieldValue: String(meeting.id) },
      { fieldLabel: 'Вид встречи', fieldValue: meeting.meetingType },
      {
        fieldLabel: 'Город проведения собрания',
        fieldValue: meeting.town
      },
      {
        fieldLabel: 'Адрес проведения собрания',
        fieldValue: meeting.address
      },
      {
        fieldLabel: 'Дата собрания',
        fieldValue: formatDate(meeting.dateOfMeeting)
      },
      {
        fieldLabel: 'Дата составления протокола',
        fieldValue: formatDate(meeting.dateOfProtocol)
      },
      {
        fieldLabel: 'Начало регистрации Участников собрания',
        fieldValue: formatTime(meeting.startOfRegistration)
      },
      {
        fieldLabel: 'Окончание регистрации Участников собрания',
        fieldValue: formatTime(meeting.endOfRegistration)
      },
      {
        fieldLabel: 'Время начала собрания',
        fieldValue: formatTime(meeting.startOfMeeting)
      },
      {
        fieldLabel: 'Время окончания собрания',
        fieldValue: formatTime(meeting.endOfMeeting)
      }
    ],
    [meeting]
  );

  return (
    <CommonCard
      key={meeting.id}
      title='Информация о встрече'
      horizontal
      content={{ data }}
    />
  );
};
