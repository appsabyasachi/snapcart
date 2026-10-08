"use client"

import axios from "axios"
import { useEffect } from "react"
import { useSession } from "next-auth/react"
import { useDispatch } from "react-redux"
import { AppDispatch } from "@/redux/store"
import { setUserData } from "@/redux/userSlice"

function useGetMe() {
    const { data: session, status } = useSession()
    const dispatch = useDispatch<AppDispatch>()

    useEffect(() => {
        if (status !== "authenticated" || !session?.user?.id) return

        const getMe = async () => {
            try {
                const result = await axios.get("/api/me")
                dispatch(setUserData(result.data))
            } catch (error) {
                console.error(error)
            }
        }

        getMe()
    }, [session?.user?.id, status])
}

export default useGetMe
