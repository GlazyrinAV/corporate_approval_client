import { useNavigate, useParams } from 'react-router';
import { PartcipantsInfo } from '../../../features/participant/getAll/ParticipantsInfo';
import styles from './ParticipantList.module.css';
import { CommonButton } from '../../../shared/ui/common-button/CommonButton';
import { routeBuilders } from '../../../app/routes';

export const ParticipantList = () => {
  const navigate = useNavigate();
  const params = useParams<{ companyId: string }>();

  const companyId = Number(params?.companyId);

  if (Number.isNaN(companyId)) {
    return <p>Некорректные параметры URL</p>;
  }

  const handleClick = (participantId: number) => {
    navigate(routeBuilders.currentParticipant({ companyId, participantId }));
  };

  return (
    <section className={styles.wrapper}>
      <div className={styles.actions}>
        <CommonButton
          onClick={() => navigate(routeBuilders.currentCompany({ companyId }))}
        >
          Назад
        </CommonButton>
        <CommonButton
          color='secondary'
          onClick={() => navigate(routeBuilders.newParticipant({ companyId }))}
        >
          Add Participant
        </CommonButton>
      </div>
      <PartcipantsInfo companyId={companyId} onClick={handleClick} />
    </section>
  );
};
