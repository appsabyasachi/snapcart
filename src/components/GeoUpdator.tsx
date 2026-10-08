"use client"

import { getSocket } from '@/lib/socket'
import { useEffect } from 'react'

function GeoUpdator({userId}:{userId:string}) {
    const socket=getSocket()

    useEffect(()=>{
if(userId) {
    socket.emit("User",userId)
    if(!navigator.geolocation) return
    const watcher=navigator.geolocation.watchPosition((pos)=>{
        const lat = pos.coords.latitude
        const lon = pos.coords.longitude
        socket.emit("update-location",{
            userId,
            latitude:lat,
            longitude:lon
        })
    },(error)=>{
        console.log(error)
    },{enableHighAccuracy:true})
    return()=>navigator.geolocation.clearWatch(watcher)
}
    },[socket,userId])

  return null
}

export default GeoUpdator
