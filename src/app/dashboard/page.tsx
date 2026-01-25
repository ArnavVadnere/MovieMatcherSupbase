import { redirect } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { Film, Plus, LogOut, Users } from 'lucide-react';
import JoinRoomForm from '@/components/JoinRoomForm';

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const { data: profile } = await supabase
    .from('users')
    .select('*')
    .eq('id', user.id)
    .single();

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
    <main className="min-h-screen">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-900/50">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Link href="/dashboard" className="flex items-center gap-2">
            <Film className="h-6 w-6 text-red-500" />
            <span className="text-xl font-bold">
              Movie<span className="text-red-500">Matcher</span>
            </span>
          </Link>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              {profile?.avatar_url && (
                <img
                  src={profile.avatar_url}
                  alt={profile.display_name || 'User'}
                  className="h-8 w-8 rounded-full"
                />
              )}
              <span className="hidden text-sm text-gray-300 sm:inline">
                {profile?.display_name}
              </span>
            </div>
            <form action="/auth/signout" method="post">
              <button
                type="submit"
                className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-gray-800 hover:text-white"
                title="Sign out"
              >
                <LogOut className="h-5 w-5" />
              </button>
            </form>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="mx-auto max-w-6xl px-4 py-8">
        <h1 className="mb-8 text-3xl font-bold">Dashboard</h1>

        <div className="grid gap-8 md:grid-cols-2">
          {/* Create Room Card */}
          <div className="rounded-2xl bg-gray-900 p-6">
            <div className="mb-4 inline-flex rounded-full bg-red-500/10 p-3 text-red-500">
              <Plus className="h-6 w-6" />
            </div>
            <h2 className="mb-2 text-xl font-semibold">Create a Room</h2>
            <p className="mb-6 text-gray-400">
              Start a new session and invite your friends to find movies together.
            </p>
            <Link
              href="/room/create"
              className="inline-flex items-center gap-2 rounded-lg bg-red-500 px-6 py-3 font-medium transition-colors hover:bg-red-600"
            >
              <Plus className="h-5 w-5" />
              Create Room
            </Link>
          </div>

          {/* Join Room Card */}
          <div className="rounded-2xl bg-gray-900 p-6">
            <div className="mb-4 inline-flex rounded-full bg-green-500/10 p-3 text-green-500">
              <Users className="h-6 w-6" />
            </div>
            <h2 className="mb-2 text-xl font-semibold">Join a Room</h2>
            <p className="mb-6 text-gray-400">
              Enter a room code to join your friends&apos; session.
            </p>
            <JoinRoomForm />
          </div>
        </div>

        {/* Recent Rooms */}
        {recentRooms && recentRooms.length > 0 && (
          <div className="mt-12">
            <h2 className="mb-4 text-xl font-semibold">Recent Rooms</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
                    className="group rounded-xl bg-gray-900 p-4 transition-all hover:bg-gray-800"
                  >
                    <div className="mb-2 flex items-center justify-between">
                      <span className="font-mono text-lg font-bold">{room.code}</span>
                      <span
                        className={`rounded-full px-2 py-1 text-xs ${
                          room.status === 'waiting'
                            ? 'bg-yellow-500/10 text-yellow-500'
                            : room.status === 'active'
                              ? 'bg-green-500/10 text-green-500'
                              : 'bg-gray-500/10 text-gray-500'
                        }`}
                      >
                        {room.status}
                      </span>
                    </div>
                    <p className="text-sm text-gray-400">
                      {isHost ? 'You hosted' : 'You joined'} •{' '}
                      {new Date(room.created_at).toLocaleDateString()}
                    </p>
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
