import { checkResponse, BASE_URL } from '../../../shared/utils/commonApi';
import type {
  TMeetingParticipant,
  TMeetingParticipantPageable
} from '../types/currentMeetingParticipant';

type QueryParam = {
  queryName: string;
  queryValue: string;
};

const buildMeetingParticipantUrl = (
  companyId: number,
  meetingId: number | undefined,
  path: string,
  page?: number | null,
  queryParams?: QueryParam[]
) => {
  const base =
    meetingId != null
      ? `${BASE_URL}/${companyId}/meeting/${meetingId}${path}`
      : `${BASE_URL}/${companyId}/meeting${path}`;

  const searchParams = new URLSearchParams();

  if (page != null) {
    searchParams.set('page', String(page - 1));
  }

  if (queryParams) {
    for (const param of queryParams) {
      searchParams.set(param.queryName, param.queryValue);
    }
  }

  const query = searchParams.toString();
  return query ? `${base}?${query}` : base;
};

export const getPotentialMeetingParticipantsForCurrentMeetingApi = (
  companyId: number,
  meetingId: number,
  page: number
) =>
  fetch(
    buildMeetingParticipantUrl(
      companyId,
      meetingId,
      '/participants/potentials',
      page
    )
  ).then((res) => checkResponse<TMeetingParticipantPageable>(res));

export const getPotentialMeetingParticipantsForNewMeetingApi = (
  companyId: number,
  meetingType: string,
  page?: number
) =>
  fetch(
    buildMeetingParticipantUrl(companyId, undefined, '/potentials', page, [
      { queryName: 'meetingType', queryValue: meetingType }
    ])
  ).then((res) => checkResponse<TMeetingParticipantPageable>(res));

export const getAllMeetingParticipantsApi = (
  companyId: number,
  meetingId: number,
  page?: number | null
) =>
  fetch(
    buildMeetingParticipantUrl(companyId, meetingId, '/participants', page)
  ).then((res) => checkResponse<TMeetingParticipantPageable>(res));

export const getMeetingParticipantApi = (
  companyId: number,
  meetingId: number,
  participantId: number
) =>
  fetch(
    buildMeetingParticipantUrl(
      companyId,
      meetingId,
      `/participants/${participantId}`
    )
  ).then((res) => checkResponse<TMeetingParticipant>(res));
