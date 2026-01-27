import { redirect } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { Plus, LogOut, ArrowRight, Clock } from 'lucide-react';
import JoinRoomForm from '@/components/JoinRoomForm';

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const { data: profile } = await supabase.from('users').select('*').eq('id', user.id).single();

  const { data: recentRooms } = await supabase
    .from('room_members')
    .select(
      `
      room_id,
      rooms (
        id,
        code,
        status,
        created_at,
        host_id
      )
    `
    )
    .eq('user_id', user.id)
    .order('joined_at', { ascending: false })
    .limit(5);

  return (
    <main className="min-h-screen bg-gradient-premium">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-surface-200/50 bg-surface-0/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-4">
          <Link href="/dashboard" className="text-lg font-semibold tracking-tight text-surface-900">
            matcher
          </Link>

          <div className="flex items-center gap-4">
            {profile?.avatar_url ? (
              <img
                src={profile.avatar_url}
                alt={profile.display_name || 'User'}
                className="h-8 w-8 rounded-full ring-2 ring-surface-200"
              />
            ) : (
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-surface-200 text-sm font-medium text-surface-600">
                {(profile?.display_name || 'U').charAt(0).toUpperCase()}
              </div>
            )}
            <form action="/auth/signout" method="post">
              <button
                type="submit"
                className="rounded-lg p-2 text-surface-500 transition-colors hover:bg-surface-100 hover:text-surface-700"
                title="Sign out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="mx-auto max-w-3xl px-6 py-12">
        {/* Welcome */}
        <div className="mb-12">
          <p className="mb-1 text-sm font-medium text-surface-500">Welcome back</p>
          <h1 className="text-2xl font-semibold tracking-tight text-surface-900">
            {profile?.display_name || 'there'}
          </h1>
        </div>

        {/* Actions Grid */}
        <div className="mb-16 grid gap-4 md:grid-cols-2">
          {/* Create Room */}
          <Link
            href="/room/create"
            className="group relative overflow-hidden rounded-2xl border border-surface-200/50 bg-surface-50 p-6 transition-all duration-300 hover:border-accent-500/30 hover:bg-surface-100"
          >
            <div className="absolute right-0 top-0 h-32 w-32 translate-x-8 -translate-y-8 rounded-full bg-accent-500/5 blur-2xl transition-all duration-300 group-hover:bg-accent-500/10" />
            <div className="relative">
              <div className="mb-4 inline-flex rounded-xl bg-accent-500/10 p-3">
                <Plus className="h-5 w-5 text-accent-500" />
              </div>
              <h2 className="mb-1 text-base font-semibold text-surface-900">New session</h2>
              <p className="mb-4 text-sm text-surface-500">
                Create a room and invite friends
              </p>
              <div className="inline-flex items-center gap-1 text-sm font-medium text-accent-500">
                Get started
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
              </div>
            </div>
          </Link>

          {/* Join Room */}
          <div className="rounded-2xl border border-surface-200/50 bg-surface-50 p-6">
            <h2 className="mb-1 text-base font-semibold text-surface-900">Join session</h2>
            <p className="mb-4 text-sm text-surface-500">
              Enter a code to join
            </p>
            <JoinRoomForm />
          </div>
        </div>

        {/* Recent Rooms */}
        {recentRooms && recentRooms.length > 0 && (
          <div>
            <div className="mb-4 flex items-center gap-2">
              <Clock className="h-4 w-4 text-surface-400" />
              <h2 className="text-sm font-medium text-surface-500">Recent</h2>
            </div>
            <div className="space-y-2">
              {recentRooms.map((item) => {
                const roomData = item.rooms as unknown;
                const room = (Array.isArray(roomData) ? roomData[0] : roomData) as {
                  id: string;
                  code: string;
                  status: string;
                  created_at: string;
                  host_id: string;
                } | null;
                if (!room) return null;
                const isHost = room.host_id === user.id;

                return (
                  <Link
                    key={room.id}
                    href={`/room/${room.code}`}
                    className="group flex items-center justify-between rounded-xl border border-surface-200/50 bg-surface-50 p-4 transition-all duration-200 hover:border-surface-300 hover:bg-surface-100"
                  >
                    <div className="flex items-center gap-4">
                      <span className="font-mono text-sm font-semibold text-surface-700">
                        {room.code}
                      </span>
                      <span className="text-xs text-surface-400">
                        {isHost ? 'Hosted' : 'Joined'} {formatRelativeDate(room.created_at)}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <StatusBadge status={room.status} />
                      <ArrowRight className="h-4 w-4 text-surface-400 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles = {
    waiting: 'bg-amber-500/10 text-amber-500',
    active: 'bg-emerald-500/10 text-emerald-500',
    completed: 'bg-surface-300 text-surface-500',
  };

  return (
    <span className={`rounded-full px-2 py-0.5 text-2xs font-medium ${styles[status as keyof typeof styles] || styles.completed}`}>
      {status}
    </span>
  );
}

function formatRelativeDate(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 'today';
  if (diffDays === 1) return 'yesterday';
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
