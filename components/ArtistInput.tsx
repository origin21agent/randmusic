'use client';

interface ArtistInputProps {
  onSubmit: (artist1: string, artist2: string) => void;
  loading: boolean;
}

export default function ArtistInput({ onSubmit, loading }: ArtistInputProps) {
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const artist1 = (form.elements.namedItem('artist1') as HTMLInputElement).value.trim();
    const artist2 = (form.elements.namedItem('artist2') as HTMLInputElement).value.trim();
    if (artist1 && artist2) onSubmit(artist1, artist2);
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-lg space-y-4">
      <div className="flex flex-col gap-3">
        <input
          name="artist1"
          type="text"
          placeholder="First artist (e.g. Radiohead)"
          disabled={loading}
          required
          className="w-full px-4 py-3 bg-neutral-800 border border-neutral-700 rounded-lg text-white placeholder-neutral-500 focus:outline-none focus:border-purple-500 disabled:opacity-50"
        />
        <input
          name="artist2"
          type="text"
          placeholder="Second artist (e.g. Portishead)"
          disabled={loading}
          required
          className="w-full px-4 py-3 bg-neutral-800 border border-neutral-700 rounded-lg text-white placeholder-neutral-500 focus:outline-none focus:border-purple-500 disabled:opacity-50"
        />
      </div>
      <button
        type="submit"
        disabled={loading}
        className="w-full py-3 bg-purple-600 hover:bg-purple-700 disabled:bg-neutral-700 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-colors"
      >
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Finding similar artists... (may take ~30 sec)
          </span>
        ) : (
          'Find Similar Artists'
        )}
      </button>
    </form>
  );
}
