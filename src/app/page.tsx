import Link from 'next/link';
import { Film, Users, Sparkles, ArrowRight } from 'lucide-react';

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col">
      {/* Hero Section */}
      <div className="flex flex-1 flex-col items-center justify-center px-4 py-16 text-center">
        <div className="mb-8 flex items-center gap-2">
          <Film className="h-12 w-12 text-red-500" />
          <h1 className="text-4xl font-bold md:text-6xl">
            Movie<span className="text-red-500">Matcher</span>
          </h1>
        </div>

        <p className="mb-8 max-w-2xl text-lg text-gray-400 md:text-xl">
          Stop arguing about what to watch. Swipe on movies together and find the perfect match for
          your group.
        </p>

        <Link
          href="/login"
          className="group flex items-center gap-2 rounded-full bg-red-500 px-8 py-4 text-lg font-semibold transition-all hover:bg-red-600 hover:shadow-lg hover:shadow-red-500/25"
        >
          Get Started
          <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>

      {/* Features Section */}
      <div className="border-t border-gray-800 bg-gray-900/50 px-4 py-16">
        <div className="mx-auto max-w-6xl">
          <h2 className="mb-12 text-center text-3xl font-bold">How it works</h2>
          <div className="grid gap-8 md:grid-cols-3">
            <FeatureCard
              icon={<Users className="h-10 w-10" />}
              title="Create a Room"
              description="Start a room and share the code with your friends. Select your streaming platforms to filter movies."
            />
            <FeatureCard
              icon={<Film className="h-10 w-10" />}
              title="Swipe Together"
              description="Everyone swipes right on movies they want to watch, left on ones they don't. It's that simple."
            />
            <FeatureCard
              icon={<Sparkles className="h-10 w-10" />}
              title="Find Your Match"
              description="When everyone agrees on a movie, it's a match! No more endless debates about what to watch."
            />
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-gray-800 px-4 py-8 text-center text-sm text-gray-500">
        <p>Built with Next.js, Supabase, and TMDB</p>
      </footer>
    </main>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl bg-gray-800/50 p-8 text-center transition-all hover:bg-gray-800">
      <div className="mb-4 inline-flex rounded-full bg-red-500/10 p-4 text-red-500">{icon}</div>
      <h3 className="mb-2 text-xl font-semibold">{title}</h3>
      <p className="text-gray-400">{description}</p>
    </div>
  );
}
