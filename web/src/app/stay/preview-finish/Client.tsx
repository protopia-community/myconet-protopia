'use client'
// TEMPORARY, not committed
import { FinishFlow } from '@/modules/m20-stays/book/FinishFlow'
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function Client({ v, x }: { v: any; x: any }) {
  return <FinishFlow v={v} token="preview" x={x} onClose={() => {}} />
}
