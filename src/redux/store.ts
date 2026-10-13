import { configureStore } from "@reduxjs/toolkit";
import userSlice from "./userSlice";
import cardSlice from "./cardSlice";


export const store = configureStore({
    reducer: {
        user: userSlice,
        card: cardSlice
    }
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch