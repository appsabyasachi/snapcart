export default function AboutUsPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col justify-center gap-6 px-6 py-16 text-gray-900 dark:text-gray-100">
      <p className="text-sm font-semibold uppercase tracking-[0.22em] text-emerald-600 dark:text-emerald-400">
        About SnapCart
      </p>
      <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
        We make grocery shopping simpler and faster.
      </h1>
      <p className="max-w-2xl text-lg text-gray-600 dark:text-gray-300">
        SnapCart connects households with reliable grocery stores and delivery partners,
        making it easy to discover essentials, place orders, and track updates in real time.
      </p>
    </main>
  );
}
