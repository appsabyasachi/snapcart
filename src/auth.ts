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

                    // ১. এখানে অবশ্যই 'role' রিটার্ন করতে হবে
                    return {
                        id: user._id.toString(),
                        name: user.name,
                        email: user.email,
                        role: user.role, // <-- রোল ফিল্ড যুক্ত করা হলো
                        image: user.image || null,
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
                    user.role = existingUser.role; // Google ইউজারের ডাটাবেস রোল
                } else {
                    const newUser = new User({
                        name: user.name,
                        email: user.email,
                        image: user.image,
                        role: "USER",
                    });
                    await newUser.save();
                    user.id = newUser._id.toString();
                    user.role = "USER";
                }
                return true;
            }
            return true;
        },

        async jwt({ token, user, trigger, session }: {
            token: JWT & { role?: string; mobile?: string };
            user?: (AuthUser & { role?: string });
            trigger?: "signIn" | "signUp" | "update";
            session?: { mobile?: string; role?: string };
        }) {
            // ২. লগইন করার সময় user অবজেক্ট থেকে role টোকেনে সেট করা
            if (user) {
                token.id = user.id;
                token.role = user.role;
            }
            if (trigger === "update") {
                if (session?.mobile) token.mobile = session.mobile;
                if (session?.role) token.role = session.role;
            }
            return token;
        },

        async session({ session, token }: { session: Session; token: JWT & { role?: string; mobile?: string } }) {
            // ৩. টোকেন থেকে id এবং role সেশনের user অবজেক্টে সেট করা
            if (session.user) {
                if (token.id) session.user.id = token.id as string;
                if (token.role) (session.user as any).role = token.role;
                if (token.mobile) (session.user as any).mobile = token.mobile;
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