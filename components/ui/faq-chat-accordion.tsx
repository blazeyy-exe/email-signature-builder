'use client'
/**
 * Questions and answers as a chat: press a question and the answer is typed back.
 * After the FAQ Chat Accordion by anshuman008 on 21st.dev. Its styles are under "the chat" in app/custom/custom.css.
 */
import type { ReactNode } from 'react'
import { Accordion } from '@base-ui/react/accordion'
import { Plus } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface ChatQuestion { question: string; answer: ReactNode; /** An emoji stuck to a corner of the question. */ sticker?: string; side?: 'left' | 'right' }

/** Several can be open, so it reads on like a conversation. Closed answers are still found by the browser's own search. */
export function FaqChatAccordion({ items, note, children, className }: { items: readonly ChatQuestion[]; note?: string; children?: ReactNode; className?: string }) {
  return (
    <div className={cn('faq-chat', className)}>
      {note && <p className="faq-note">{note}</p>}
      <Accordion.Root multiple hiddenUntilFound defaultValue={[0]}>
        {items.map(({ question, answer, sticker, side = 'right' }, i) => (
          <Accordion.Item key={question} value={i} className="faq-item">
            <Accordion.Header className="faq-head">
              <Accordion.Trigger className="faq-ask">
                <span className="faq-bubble">{question}{sticker && <span className={`faq-sticker ${side}`} aria-hidden="true">{sticker}</span>}</span>
                <Plus aria-hidden="true" />
              </Accordion.Trigger>
            </Accordion.Header>
            <Accordion.Panel className="faq-panel">
              <div className="faq-answer"><span className="faq-dots" aria-hidden="true"><i /><i /><i /></span><p>{answer}</p></div>
            </Accordion.Panel>
          </Accordion.Item>
        ))}
      </Accordion.Root>
      {children}
    </div>
  )
}
