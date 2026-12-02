import { useDispatch } from 'react-redux';
import { useNavigate, useParams } from 'react-router';
import type { AppDispatch } from '../../../app/store';
import type { TMeeting } from '../../../features/meeting/types/currentMeeting';
import { EditMeeting } from '../../../features/meeting/editMeeting/EditMeeting';
import { updateMeeting } from '../../../features/meeting/editMeeting/EditMeeting-slice';
import { routeBuilders } from '../../../app/routes';

export const EditMeetingPage = () => {
  const params = useParams<{ companyId: string; meetingId?: string }>();
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const companyId = Number(params?.companyId);
  const meetingId = Number(params?.meetingId);

  const handleSubmit = (meeting: TMeeting) => {
    dispatch(updateMeeting({ companyId, meeting }));
    navigate(routeBuilders.currentMeeting({ companyId, meetingId }));
  };

  return <EditMeeting onSubmit={handleSubmit} />;
};
