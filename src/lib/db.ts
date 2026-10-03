import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
    throw new Error("Please provide a valid MongoDB URI");
}

let cached = global.mongoose

if (!cached) {
    cached = global.mongoose = {
        conn: null,
        promise: null,
    };
}

const connectionDB = async () => {
    if (cached.conn) {
        return cached.conn;
    }
    if (!cached.promise) {
        cached.promise = mongoose.connect(MONGODB_URI as string).then((conn) => conn.connection);
    }
    try {
        const conn = await cached.promise
        return conn;
    }
    catch (error) {
        cached.promise = null;
        throw error;
    }
}

export default connectionDB;