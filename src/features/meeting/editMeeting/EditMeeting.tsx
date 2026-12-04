import { useNavigate, useParams } from 'react-router';
import type { TMeeting } from '../types/currentMeeting';
import styles from './EditMeeting.module.css';
import { CommonButton } from '../../../shared/ui/common-button/CommonButton';
import { MeetingEditForm } from '../../../entities/meeting/meetingEditForm/MeetingEditForm';
import { routeBuilders } from '../../../app/routes';

const BACK_BUTTON_LABEL = 'Назад';

type EditMeetingProps = {
  currentMeeting?: TMeeting;
  onSubmit: (meeting: TMeeting) => void;
};

export const EditMeeting = ({ currentMeeting, onSubmit }: EditMeetingProps) => {
  const params = useParams<{ companyId: string }>();
  const companyId = Number(params?.companyId);
  const navigate = useNavigate();

  const handleBack = () => {
    if (currentMeeting && !Number.isNaN(companyId)) {
      navigate(
        routeBuilders.currentMeeting({
          companyId,
          meetingId: currentMeeting.id
        })
      );
    } else if (!Number.isNaN(companyId)) {
      navigate(routeBuilders.meetings({ companyId }));
    }
  };

  return (
    <section className={styles.container}>
      <div className={styles.actions}>
        <CommonButton aria-label={BACK_BUTTON_LABEL} onClick={handleBack}>
          {BACK_BUTTON_LABEL}
        </CommonButton>
      </div>
      <div className={styles.content}>
        <MeetingEditForm onSubmit={onSubmit} />
      </div>
    </section>
  );
};
