import { io, Socket } from "socket.io-client"

let socket: Socket | null = null

export const getSocket = () => {
    if (!socket) {
        const serverUrl = process.env.NEXT_PUBLIC_SOCKET_SERVER
        if (!serverUrl) {
            throw new Error("NEXT_PUBLIC_SOCKET_SERVER is not configured")
        }

        socket = io(serverUrl)
        socket.on("connect", () => {
            console.log("Connected", socket?.id)
        })
        socket.on("connect_error", (error) => {
            console.error("Socket connection failed:", error.message)
        })
    }
    return socket
}