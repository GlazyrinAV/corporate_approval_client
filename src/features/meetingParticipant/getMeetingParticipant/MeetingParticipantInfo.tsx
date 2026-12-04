import { CommonCard } from '../../../shared/ui/common-card/CommonCard';
import { PARTICIPANT_TYPE } from '../../../shared/utils/participantTypes';
import type { TMeetingParticipant } from '../types/currentMeetingParticipant';

type MeetingParticipantInfoProps = {
  meetingParticipant: TMeetingParticipant;
};

export const MeetingParticipantInfo = ({
  meetingParticipant
}: MeetingParticipantInfoProps) => {
  const participant = meetingParticipant.participant;

  const data = [
    { fieldLabel: 'ФИО', fieldValue: participant.name },
    {
      fieldLabel: 'Дата рождения',
      fieldValue: participant.dateOfBirth?.toString() ?? '-'
    },
    {
      fieldLabel: 'Документ удостоверяющий личность',
      fieldValue: participant.idDocument ?? '-'
    },
    {
      fieldLabel: 'Данные документа',
      fieldValue: participant.idDocumentData ?? '-'
    },
    {
      fieldLabel: 'Адрес регистрации',
      fieldValue: participant.registrationAddress ?? '-'
    },
    {
      fieldLabel: 'Номинальная доля в уставном капитале',
      fieldValue: String(participant.nominalShare ?? 0)
    },
    {
      fieldLabel: 'Фактическая доля',
      fieldValue: String(participant.share ?? 0)
    },
    {
      fieldLabel: 'Тип участника',
      fieldValue: participant.participantType ?? '-'
    },
    {
      fieldLabel: 'Присутствует на собрании',
      fieldValue: meetingParticipant.isPresent ? 'Присутствует' : 'Отсутствует'
    },
    {
      fieldLabel: 'Активен',
      fieldValue: participant.isActive ? 'Да' : 'Нет'
    }
  ];

  return (
    <CommonCard
      key={participant.id}
      title='Информация об участнике'
      horizontal
      content={{ data }}
    />
  );
};
