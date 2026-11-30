import { useDispatch } from 'react-redux';
import type { AppDispatch } from '../../../app/store';
import { useNavigate, useParams } from 'react-router';
import type { TNewParticipant } from '../../../features/participant/types/newParticipant';
import { saveParticipant } from '../../../features/participant/getParticipant/currentParticipant-slice';
import { EditParticipant } from '../../../features/participant/editParticipant/EditParticipant';
import { routeBuilders } from '../../../app/routes';

export const NewParticipant = () => {
  const params = useParams<{ companyId: string }>();
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  const companyId = Number(params?.companyId);

  if (Number.isNaN(companyId)) {
    return <p>Некорректные параметры URL</p>;
  }

  const handleSubmit = (participant: TNewParticipant) => {
    dispatch(saveParticipant({ companyId, participant }));
    navigate(routeBuilders.participants({ companyId }));
  };

  return <EditParticipant onSubmit={handleSubmit} />;
};
