"use client"

import { SubmitEvent, useEffect, useState } from "react"
import io from "socket.io-client"

interface Message {
  message: string
  author: string
  date: string
}

export default function Home() {
  const [author, setAuthor] = useState("")
  const [messages, setMessages] = useState<Message[]>([])
  const [newMessage, setNewMessage] = useState("")

  useEffect(() => {
    const socket = io(
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"
    )

    socket.on("connect", () => {
      console.log("Conectado ao servidor")

      socket.on("message", (data: Message) => {
        setMessages((oldState) => [...oldState, data])
      })
    })

    return () => {
      socket.off("message")
      socket.disconnect()
    }
  }, [])

  function handleSubmit(e: SubmitEvent) {
    e.preventDefault()

    if (!author.trim() || !newMessage.trim()) return

    fetch(`${process.env.NEXT_PUBLIC_API_URL}/messages`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message: newMessage,
        author,
        date: new Date().toISOString(),
      }),
    })
      .catch(() => alert("Erro ao enviar mensagem"))
      .finally(() => setNewMessage(""))
  }

  return (
    <main className="h-screen flex flex-col bg-[#111b21] text-white">

      {/* Header */}
      <header className="bg-[#202c33] border-b border-black/20 p-4 shadow-md">
        <div className="max-w-5xl mx-auto">
          <h1 className="text-xl font-semibold">
            Chat Online
          </h1>

          <input
            type="text"
            placeholder="Seu nome"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            className="
              mt-3
              w-full
              bg-[#2a3942]
              rounded-lg
              px-4
              py-3
              outline-none
              border
              border-transparent
              focus:border-[#25d366]
            "
          />
        </div>
      </header>

      {/* Chat */}
      <section
        className="
          flex-1
          overflow-y-auto
          px-4
          py-6
          bg-[#0b141a]
        "
      >
        <div className="max-w-5xl mx-auto space-y-2">
          {messages.length === 0 ? (
            <div className="h-full flex items-center justify-center text-zinc-500">
              Nenhuma mensagem ainda
            </div>
          ) : (
            messages.map((message, index) => {
              const isMe = message.author === author

              return (
                <div
                  key={index}
                  className={`flex ${
                    isMe ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`
                      relative
                      max-w-[80%]
                      md:max-w-[60%]
                      px-3
                      py-2
                      rounded-lg
                      shadow
                      ${
                        isMe
                          ? "bg-[#005c4b]"
                          : "bg-[#202c33]"
                      }
                    `}
                  >
                    {!isMe && (
                      <div className="text-[#53bdeb] text-sm font-semibold mb-1">
                        {message.author}
                      </div>
                    )}

                    <p className="break-words text-[15px] leading-relaxed">
                      {message.message}
                    </p>

                    <div className="flex justify-end mt-1">
                      <span className="text-[11px] text-zinc-400">
                        {new Date(message.date).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </section>

      {/* Input */}
      <footer className="bg-[#202c33] p-4">
        <div className="max-w-5xl mx-auto">
          <form
            onSubmit={handleSubmit}
            className="flex gap-3"
          >
            <input
              type="text"
              placeholder="Digite uma mensagem"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              className="
                flex-1
                bg-[#2a3942]
                rounded-full
                px-5
                py-3
                outline-none
                border
                border-transparent
                focus:border-[#25d366]
              "
            />

            <button
              type="submit"
              className="
                bg-[#25d366]
                hover:bg-[#20bd5c]
                text-black
                font-semibold
                px-8
                rounded-full
                transition
              "
            >
              Enviar
            </button>
          </form>
        </div>
      </footer>
    </main>
  )
}