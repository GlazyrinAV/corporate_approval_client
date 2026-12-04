import { useNavigate, useParams } from 'react-router';
import styles from './CurrentParticipant.module.css';
import { CommonButton } from '../../../shared/ui/common-button/CommonButton';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch } from '../../../app/store';
import {
  fetchParticipantById,
  getCurrentParticipant,
  getError,
  removeParticipant
} from '../../../features/participant/getParticipant/currentParticipant-slice';
import { getIsLoading } from '../../../features/participant/getAll/participants-slice';
import { ParticipantInfo } from '../../../features/participant/getParticipant/ParticipantInfo';
import { useEffect } from 'react';
import { Preloader } from '../../../shared/ui/preloader/Preloader';
import { routeBuilders } from '../../../app/routes';

export const CurrentParticipant = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const params = useParams<{ companyId: string; participantId?: string }>();
  const companyId = Number(params?.companyId);
  const participantId = Number(params?.participantId);
  const participant = useSelector(getCurrentParticipant);
  const isLoading = useSelector(getIsLoading);
  const error = useSelector(getError);

  useEffect(() => {
    if (Number.isNaN(companyId) || Number.isNaN(participantId)) return;

    dispatch(fetchParticipantById({ companyId, participantId }));
  }, [dispatch, companyId, participantId]);

  const handleDelete = () => {
    dispatch(removeParticipant({ companyId, participantId }));
    navigate(routeBuilders.participants({ companyId }));
  };

  return (
    <div className={styles.container}>
      <div className={styles.navigation}>
        <CommonButton
          onClick={() => navigate(routeBuilders.participants({ companyId }))}
        >
          Назад
        </CommonButton>
      </div>
      <div className={styles.actions}>
        <CommonButton
          color='secondary'
          onClick={() =>
            navigate(
              routeBuilders.editParticipant({ companyId, participantId })
            )
          }
        >
          Edit Participant
        </CommonButton>
        <CommonButton color='error' onClick={handleDelete}>
          Delete Participant
        </CommonButton>
      </div>
      <section>
        {isLoading ? (
          <Preloader />
        ) : error ? (
          <p className={styles.error}>{String(error)}</p>
        ) : participant ? (
          <ParticipantInfo participant={participant} />
        ) : (
          <p>Данные отсутствуют</p>
        )}
      </section>
    </div>
  );
};
