export default function PasteNotFound() {
  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 p-6 flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-xl font-semibold text-zinc-300">Paste not found</h1>
        <p className="text-zinc-500 mt-2">
          This paste does not exist, has expired, or has reached its view limit.
        </p>
        <a
          href="/"
          className="inline-block mt-4 text-emerald-400 hover:underline"
        >
          Create a new paste
        </a>
      </div>
    </main>
  );
}
