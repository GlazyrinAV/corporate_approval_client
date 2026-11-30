import { useNavigate, useParams } from 'react-router';
import styles from './MeetingParticipantList.module.css';
import { CommonButton } from '../../../shared/ui/common-button/CommonButton';
import { MeetingParticipantsInfo } from '../../../features/meetingParticipant/getAllMeetingParticipants/MeetingParticipantsInfo';
import { routeBuilders } from '../../../app/routes';

export const MeetingParticipantsList = () => {
  const navigate = useNavigate();
  const params = useParams<{ companyId: string; meetingId: string }>();

  const companyId = Number(params?.companyId);
  const meetingId = Number(params?.meetingId);

  const handleClick = (participantId: number) => {
    navigate(
      routeBuilders.currentMeetingParticipant({
        companyId,
        meetingId,
        meetingParticipantId: participantId
      })
    );
  };

  const handleBack = () => {
    navigate(routeBuilders.currentMeeting({ companyId, meetingId }));
  };

  const handleEdit = () => {
    navigate(routeBuilders.editMeetingParticipants({ companyId, meetingId }));
  };

  return (
    <section className={styles.wraper}>
      <div className={styles.actions}>
        <CommonButton onClick={handleBack}>Back</CommonButton>
        <CommonButton color='secondary' onClick={handleEdit}>
          Edit Meeting Participants
        </CommonButton>
      </div>
      <MeetingParticipantsInfo
        companyId={companyId}
        meetingId={meetingId}
        onClick={handleClick}
      />
    </section>
  );
};
