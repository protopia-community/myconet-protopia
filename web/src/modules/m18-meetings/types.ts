export type MeetingStatus = 'processing' | 'done' | 'error'

export interface ActionItem {
  text: string
  speaker?: string | null
}

export type MeetingSource = 'app_upload' | 'fireflies_direct'

export interface MeetingTranscript {
  id: string
  title: string
  meeting_date: string | null
  attendees: string[]
  status: MeetingStatus
  summary: string | null
  action_items: ActionItem[]
  transcript: string | null
  error: string | null
  source: MeetingSource
  needs_review: boolean
  circle: string | null
  created_by: string | null
  created_at: string
}

export type MeetingListItem = Pick<
  MeetingTranscript,
  'id' | 'title' | 'meeting_date' | 'attendees' | 'status' | 'source' | 'needs_review' | 'created_at'
>
