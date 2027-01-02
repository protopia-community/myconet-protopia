'use client'
import { useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import Panel from './Panel'
import { openChat, set } from './store'

/** /assistant: the same conversation that the window had, with its address. ?chat= opens an earlier one */
export default function OwnPage() {
  const chat = useSearchParams().get('chat')
  useEffect(() => { set({ news: false }); if (chat) void openChat(chat) }, [chat])
  return <><h1 className="v4-ph__title sr-only">Assistant</h1><Panel place="page" /></>
}
