'use client'
import useConversation from '@/app/hooks/useConversation'
import { FullMessageType } from '@/app/types'
import React, { useEffect, useRef, useState } from 'react'
import MessageBox from '@/app/conversations/[conversationId]/components/MessageBox'
import axios from 'axios'
import { pusherClient } from '@/app/lib/pusher'

interface BodyProps {
   initialMessages: FullMessageType[]
}
const Body: React.FC<BodyProps> = ({initialMessages}) => {
  const [messages, setMessages] = useState(initialMessages)
  const bottomRef = useRef<HTMLDivElement>(null);
  const {conversationId} = useConversation();

  useEffect(() => {
    axios.post(`/api/conversations/${conversationId}/seen`)
      .catch((error) => {
        console.error('Failed to mark conversation as seen:', error)
      })
  }, [conversationId, messages])

    useEffect(()=>{
    bottomRef.current?.scrollIntoView();
  }, [messages])

  useEffect(() => {
    if (!pusherClient) return  
    pusherClient.subscribe(conversationId)

    const messageHandler = (message: FullMessageType) => {
        setMessages((current) => [...current, message])
    }

    const updateMessageHandler = (newMessage: FullMessageType) => {
        setMessages((current) => current.map((currentMessage) => {
            if (currentMessage.id === newMessage.id) {
                return newMessage
            }
            return currentMessage
        }))
    }

    pusherClient.bind('messages:new', messageHandler)
    pusherClient.bind('message:update', updateMessageHandler)

    return () => {
        pusherClient.unsubscribe(conversationId)
        pusherClient.unbind('messages:new', messageHandler)
        pusherClient.unbind('message:update', updateMessageHandler)
    }
}, [conversationId])
  
  return (
    <div className="flex-1 overflow-y-auto bg-[#0f0c29]">
      {messages.map((message, i) => (
        <MessageBox
          isLast={i === messages.length - 1}
          key={message.id}
          data={message}
        />
      ))}
      <div ref={bottomRef} className="pt-24" />
    </div>
  )
}

export default Body


// Naya message aaya
//       ↓
// bottomRef wali div pe scroll karo
//       ↓
// User automatically neeche aa jaata hai