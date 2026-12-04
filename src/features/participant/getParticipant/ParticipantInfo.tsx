import { useMemo } from 'react';
import { CommonCard } from '../../../shared/ui/common-card/CommonCard';
import type { TParticipant } from '../types/currentParticipant';

type ParticipantInfoProps = {
  participant: TParticipant;
};

const FIELDS: Array<{ label: string; getValue: (p: TParticipant) => string }> =
  [
    { label: 'ФИО', getValue: (p) => p.name ?? '-' },
    {
      label: 'Дата рождения',
      getValue: (p) => p.dateOfBirth.toString() ?? '-'
    },
    {
      label: 'Документ удостоверяющий личность',
      getValue: (p) => p.idDocument ?? '-'
    },
    {
      label: 'Данные документа',
      getValue: (p) => p.idDocumentData ?? '-'
    },
    {
      label: 'Адрес регистрации',
      getValue: (p) => p.registrationAddress ?? '-'
    },
    {
      label: 'Номинальная доля в уставном капитале',
      getValue: (p) => p.nominalShare ?? '-'
    },
    {
      label: 'Фактическая доля',
      getValue: (p) => p.share ?? '-'
    },
    {
      label: 'Тип участника',
      getValue: (p) => p.participantType ?? '-'
    },
    {
      label: 'Активен',
      getValue: (p) => (p.isActive ? 'Да' : 'Нет')
    }
  ];

export const ParticipantInfo = ({ participant }: ParticipantInfoProps) => {
  const data = useMemo(
    () =>
      FIELDS.map((f) => ({
        fieldLabel: f.label,
        fieldValue: f.getValue(participant)
      })),
    [participant]
  );

  return (
    <CommonCard
      title='Информация об участнике'
      horizontal
      content={{ data }}
    />
  );
};
