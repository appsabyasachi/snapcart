import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface ICartItem {
    _id?: string;
    name: string;
    quantity: number;
    price: number;
    category: string;
    image?: string;
    cartQuantity: number;
}

interface ICardSlice {
    cardData: ICartItem[];
    subTotal: number;
    deliveryFee: number;
    finalTotal: number
}

const initialState: ICardSlice = {
    cardData: [],
    subTotal: 0,
    deliveryFee: 40,
    finalTotal: 40
};

const cardSlice = createSlice({
    name: "card",
    initialState,
    reducers: {
        addToCart: (state, action: PayloadAction<ICartItem>) => {
            const existingItem = state.cardData.find(
                (item) => item._id && item._id === action.payload._id
            );

            if (existingItem) {
                existingItem.cartQuantity += action.payload.cartQuantity;
            } else {
                state.cardData.push(action.payload);
            }
            cardSlice.caseReducers.calculateTotals(state)
        },
        setCartQuantity: (
            state,
            action: PayloadAction<{ _id?: string; cartQuantity: number }>
        ) => {
            const existingItem = state.cardData.find(
                (item) => item._id && item._id === action.payload._id
            );

            if (existingItem) {
                existingItem.cartQuantity = action.payload.cartQuantity;
            }
            cardSlice.caseReducers.calculateTotals(state)
        },
        removeFromCart: (state, action: PayloadAction<string>) => {
            state.cardData = state.cardData.filter(
                (item) => item._id !== action.payload
            );
            cardSlice.caseReducers.calculateTotals(state)
        },
        calculateTotals: (state) => {
            state.subTotal = state.cardData.reduce(
                (sum, item) => sum + Number(item.price) * item.cartQuantity,
                0
            )
            state.deliveryFee = state.subTotal > 1000 ? 0 : 40
            state.finalTotal = state.subTotal + state.deliveryFee
        }
    },
});

export const { addToCart, setCartQuantity, removeFromCart } = cardSlice.actions;
export default cardSlice.reducer;