import { auth } from "@/auth";
import EditProfile from "@/components/AddPhone";
import Nav from "@/components/Nav";
import connectionDB from "@/lib/db";
import User from "@/models/user.model";
import { redirect } from "next/navigation";
import UserDashboard from "@/components/UserDashboard";
import GrosaryBoyDashboard from "@/components/GrosaryBoyDashboard";
import AdminDashboard from "@/components/AdminDashboard";
import HeroSection from "@/components/HeroSection";
import GeoUpdator from "@/components/GeoUpdator";

const legacyDefaultAvatar =
  "https://res.cloudinary.com/dxj0gqv1e/image/upload/v1697040915/snapcart/default-avatar.png";

export default async function Home() {
  await connectionDB();
  const sessionUser = await auth();
  const authUser = await User.findById(sessionUser?.user?.id)
    .select("name email mobile image role")
    .lean();
  if (!authUser) {
    redirect("/login");
  } else if (authUser.mobile === null || authUser.mobile === undefined) {
    return <EditProfile />;
  }

  const userId = authUser._id.toString();
  const navUser = {
    name: authUser.name,
    email: authUser.email,
    mobile: authUser.mobile,
    image: authUser.image === legacyDefaultAvatar ? undefined : authUser.image,
    role: authUser.role,
  };

  return (
    <>
      <Nav user={navUser} />

      <GeoUpdator userId={userId} />

      <HeroSection userId={userId} />

      {authUser.role === "ADMIN" ? (
        <AdminDashboard />
      ) : authUser.role === "GROSARY_BOY" ? (
        <GrosaryBoyDashboard />
      ) : (
        <UserDashboard userId={userId} />
      )}

     
    </>
  );
}
