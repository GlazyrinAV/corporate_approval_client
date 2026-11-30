import { useDispatch, useSelector } from 'react-redux';
import {
  getCurrentParticipant,
  updateParticipant
} from '../../../features/participant/getParticipant/currentParticipant-slice';
import { useNavigate, useParams } from 'react-router';
import type { AppDispatch } from '../../../app/store';
import type { TParticipant } from '../../../features/participant/types/currentParticipant';
import { EditParticipant } from '../../../features/participant/editParticipant/EditParticipant';
import { routeBuilders } from '../../../app/routes';

export const EditParticipantPage = () => {
  const params = useParams<{ companyId: string; participantId?: string }>();
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const currentParticipant = useSelector(getCurrentParticipant);

  const companyId = Number(params?.companyId);
  const participantId = Number(params?.participantId);

  const handleSubmit = (participant: TParticipant) => {
    dispatch(
      updateParticipant({
        companyId,
        participant
      })
    );
    navigate(
      routeBuilders.currentParticipant({
        companyId,
        participantId
      })
    );
  };

  if (Number.isNaN(companyId) || Number.isNaN(participantId)) {
    return <p>Некорректные параметры URL</p>;
  }

  return (
    <EditParticipant
      currentParticipant={currentParticipant ?? undefined}
      onSubmit={handleSubmit}
    />
  );
};
