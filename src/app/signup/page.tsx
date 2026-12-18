import SignupView from "@/features/auth/signup/SignupView";

export default function SignupPage() {
  return (
    <div className="flex h-dvh w-full items-center justify-center overflow-hidden bg-zinc-100 bg-[url('/images/background/authBackground_Mobile.png')] md:bg-[url('/images/background/authBackground_Desktop.png')] bg-cover bg-center bg-no-repeat px-3 pb-3 pt-15 sm:px-4 sm:pb-4 sm:pt-18">
      <SignupView />
    </div>
  );
}
