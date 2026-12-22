/**
 * Заглушка WebSocket для /page-preview. engine.io-client (socket.io v2) запоминает
 * `window.WebSocket` при импорте модуля, поэтому этот файл импортируется первым,
 * до любых компонентов игры: сокет «подключается» вечно и ничего не шлёт наружу.
 */
class PreviewWebSocket extends EventTarget {
  static CONNECTING = 0
  static OPEN = 1
  static CLOSING = 2
  static CLOSED = 3
  readyState = 0
  binaryType = "blob"
  onopen = null
  onclose = null
  onerror = null
  onmessage = null
  constructor(public url: string) {
    super()
  }
  send() {}
  close() {
    this.readyState = 3
  }
}

if (typeof window !== "undefined" && !(window as { __previewWs?: boolean }).__previewWs) {
  ;(window as { __previewWs?: boolean }).__previewWs = true
  const Real = window.WebSocket
  window.WebSocket = new Proxy(Real, {
    construct(target, args: [string, ...unknown[]]) {
      if (String(args[0]).includes("/socket.io")) return new PreviewWebSocket(String(args[0])) as unknown as WebSocket
      return new target(...(args as [string]))
    },
  })
}

export {}
