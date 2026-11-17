export type MeetingStatus = 'processing' | 'done' | 'error'

export interface ActionItem { text: string; speaker: string | null }

export interface MeetingListItem {
  id: string
  title: string
  meeting_date: string | null
  attendees: string[]
  status: MeetingStatus
  source: string
  needs_review: boolean
  created_at: string
}

export interface Meeting extends MeetingListItem {
  summary: string | null
  action_items: ActionItem[]
  transcript: string | null
  error: string | null
  circle: string | null
  created_by: string | null
  notes_emailed_at: string | null
  notes_email_count: number | null
  notes_email_error: string | null
}

/** An action item already on the board: item index → its task */
export interface ActionLink { item_index: number; deliverable_id: string | null; project_id: string | null }

export interface BoardProject { id: string; title: string; circle: string | null; status: string }

export interface MemberOption { id: string; name: string; username: string | null }
