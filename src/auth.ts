import * as NextAuthModule from "next-auth";
import type { Session, User as AuthUser } from "next-auth";
import type { JWT } from "next-auth/jwt";
import Credentials from "next-auth/providers/credentials";
import connectionDB from "./lib/db";
import User from "./models/user.model";
import bcrypt from "bcryptjs";
import Google from "next-auth/providers/google";

const NextAuthFactory = (NextAuthModule as any).default ?? (NextAuthModule as any);

export const { handlers, signIn, signOut, auth } = NextAuthFactory({
    providers: [
        Credentials({
            credentials: {
                email: { label: "Email", type: "email" },
                password: { label: "Password", type: "password" },
            },
            async authorize(credentials) {
                if (
                    !credentials ||
                    typeof credentials.email !== "string" ||
                    typeof credentials.password !== "string"
                ) {
                    throw new Error("Email and password are required");
                }

                const email = credentials.email.trim().toLowerCase();
                const password = credentials.password;

                try {
                    await connectionDB();

                    const user = await User.findOne({ email });
                    if (!user) {
                        throw new Error("No account found with this email");
                    }

                    const isPasswordValid = await bcrypt.compare(password, user.password);
                    if (!isPasswordValid) {
                        throw new Error("Invalid email or password");
                    }

                    return {
                        id: user._id.toString(),
                        name: user.name,
                        email: user.email,
                    };
                } catch (error) {
                    console.error("Authorize error:", error);
                    throw error instanceof Error ? error : new Error("Failed to log in");
                }
            },
        }),
        Google({
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        })
    ],

    callbacks: {
        async signIn({ user, account }: { user: AuthUser & { role?: string }; account: import("next-auth").Account | null }) {
            if (account?.provider === "google") {
                await connectionDB();
                const existingUser = await User.findOne({ email: user.email });
                if (existingUser) {
                    user.id = existingUser._id.toString();
                    user.role = existingUser.role;
                } else {
                    const newUser = new User({
                        name: user.name,
                        email: user.email,
                        image: user.image,
                    });
                    await newUser.save();
                    user.id = newUser._id.toString();
                    user.role = "USER";
                }
                return true; // Allow sign-in
            }
            return true; // Allow sign-in for other providers
        },

        async jwt({ token, user }: { token: JWT; user: AuthUser | undefined }) {
            if (user) {
                token.id = user.id;
            }
            return token;
        },
        async session({ session, token }: { session: Session; token: JWT }) {
            if (session.user && token.id) {
                session.user.id = token.id as string;
            }
            return session;
        },
    },
    pages: {
        signIn: "/login",
        error: "/login",
    },
    session: {
        strategy: "jwt",
        maxAge: 30 * 24 * 60 * 60, // 30 days
    },
    secret: process.env.NEXTAUTH_SECRET,
});