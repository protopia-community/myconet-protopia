import OwnPage from '@/modules/assistant/OwnPage'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Assistant' }

/** The assistant on its own page. What someone may ask and do is decided per request (app/api/assistant) */
export default function AssistantPage() {
  return <OwnPage />
}
