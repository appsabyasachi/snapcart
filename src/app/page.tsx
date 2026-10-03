import { auth } from "@/auth";
import connectionDB from "@/lib/db";
import User from "@/models/user.model";
import Image from "next/image";

export default async function Home() {
  await connectionDB();
  const sessionUser = await auth();
  const authUser = await User.findById(sessionUser?.user?.id);
  return (
    <>
      <h1>{authUser?.name}</h1>
      <div>
        <Image
          src={authUser?.image || "/default-profile.png"}
          alt="Profile Image"
          width={150}
          height={150}
        />
      </div>
      <p>Email: {authUser?.email}</p>
      <p>Role: {authUser?.role}</p> 
    </>
  );
}
