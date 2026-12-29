


export default function useWebSocket(url: string) {
    const socket = new WebSocket(url)

    socket.onopen = () => {
        console.info('WebSocket connection opened')
    }

    socket.onerror = (error) => {
        console.error('WebSocket error:', error)
    }

    socket.onclose = (event) => {
        console.info('WebSocket connection closed:', event.code, event.reason)
    }

    return socket
}
