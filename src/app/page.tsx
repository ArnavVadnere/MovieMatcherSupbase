'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-gradient-premium">
      {/* Subtle gradient orb */}
      <div className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2 h-[600px] w-[800px] opacity-30">
        <div className="absolute inset-0 bg-gradient-radial from-accent-500/20 via-accent-900/5 to-transparent blur-3xl" />
      </div>

      {/* Navigation */}
      <nav className="relative z-10 px-6 py-6">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <Link href="/" className="text-lg font-semibold tracking-tight text-surface-900">
            matcher
          </Link>
          <Link
            href="/login"
            className="text-sm font-medium text-surface-700 transition-colors hover:text-surface-900"
          >
            Sign in
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <div className="relative z-10 flex min-h-[calc(100vh-88px)] flex-col items-center justify-center px-6 pb-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-2xl text-center"
        >
          {/* Tagline */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="mb-6 text-sm font-medium uppercase tracking-widest text-accent-400"
          >
            Decide together
          </motion.p>

          {/* Headline */}
          <h1 className="mb-6 text-4xl font-semibold leading-tight tracking-tight text-surface-950 md:text-6xl md:leading-tight">
            Find the movie
            <br />
            <span className="text-gradient">everyone wants</span>
          </h1>

          {/* Subheadline */}
          <p className="mb-10 text-lg text-surface-600 md:text-xl">
            Swipe through films with friends. When tastes align, you have your answer.
          </p>

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.5 }}
          >
            <Link
              href="/login"
              className="group inline-flex items-center gap-3 rounded-full bg-surface-950 px-8 py-4 text-base font-medium text-surface-0 transition-all duration-300 hover:bg-surface-800 hover:shadow-glow"
            >
              Start a session
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </motion.div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 0.5 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
        >
          <div className="flex flex-col items-center gap-2">
            <span className="text-xs font-medium uppercase tracking-widest text-surface-500">
              How it works
            </span>
            <motion.div
              animate={{ y: [0, 6, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
              className="h-6 w-px bg-gradient-to-b from-surface-500 to-transparent"
            />
          </div>
        </motion.div>
      </div>

      {/* How it works section */}
      <section className="relative z-10 border-t border-surface-200/50 bg-surface-50/50 px-6 py-24 backdrop-blur-sm">
        <div className="mx-auto max-w-4xl">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.6 }}
            className="grid gap-16 md:grid-cols-3"
          >
            <Step number="01" title="Create" description="Start a session and share the code with your group." />
            <Step number="02" title="Swipe" description="Everyone swipes independently. Right to save, left to skip." />
            <Step number="03" title="Match" description="When everyone agrees, you have your movie." />
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-surface-200/50 px-6 py-8">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
            <p className="text-sm text-surface-500">
              Built for movie nights
            </p>
            <div className="flex items-center gap-6 text-sm text-surface-500">
              <span>Powered by TMDB</span>
            </div>
          </div>
        </div>
      </footer>
    </main>
  );
}

function Step({ number, title, description }: { number: string; title: string; description: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.5 }}
      className="text-center"
    >
      <span className="mb-4 block font-mono text-xs text-accent-500">{number}</span>
      <h3 className="mb-2 text-lg font-semibold text-surface-900">{title}</h3>
      <p className="text-sm leading-relaxed text-surface-600">{description}</p>
    </motion.div>
  );
}
