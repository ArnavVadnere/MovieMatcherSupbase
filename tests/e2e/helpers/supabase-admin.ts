import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let adminClient: SupabaseClient | null = null;

export function createAdminClient(): SupabaseClient {
  if (adminClient) return adminClient;

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error(
      'Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variables'
    );
  }

  adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  return adminClient;
}

export interface TestUser {
  user: {
    id: string;
    email: string;
  };
  session: {
    access_token: string;
    refresh_token: string;
    expires_at?: number;
    expires_in?: number;
    token_type?: string;
  };
}

export async function createTestUser(email: string, password: string): Promise<TestUser> {
  const admin = createAdminClient();

  // Check if user already exists and delete if so
  const { data: existingUsers } = await admin.auth.admin.listUsers();
  const existingUser = existingUsers?.users.find((u) => u.email === email);
  if (existingUser) {
    await deleteTestUser(existingUser.id);
  }

  // Create auth user
  const { data: authData, error: createError } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });

  if (createError) {
    throw new Error(`Failed to create test user: ${createError.message}`);
  }

  if (!authData.user) {
    throw new Error('No user returned from createUser');
  }

  // Create user profile in public.users table
  const { error: profileError } = await admin.from('users').insert({
    id: authData.user.id,
    display_name: email.split('@')[0],
    avatar_url: null,
  });

  if (profileError) {
    // Cleanup auth user if profile creation fails
    await admin.auth.admin.deleteUser(authData.user.id);
    throw new Error(`Failed to create user profile: ${profileError.message}`);
  }

  // Sign in to get session tokens
  const { data: signInData, error: signInError } = await admin.auth.signInWithPassword({
    email,
    password,
  });

  if (signInError || !signInData.session) {
    // Cleanup if sign in fails
    await deleteTestUser(authData.user.id);
    throw new Error(`Failed to sign in test user: ${signInError?.message || 'No session'}`);
  }

  return {
    user: {
      id: authData.user.id,
      email: authData.user.email!,
    },
    session: {
      access_token: signInData.session.access_token,
      refresh_token: signInData.session.refresh_token,
      expires_at: signInData.session.expires_at,
      expires_in: signInData.session.expires_in,
      token_type: signInData.session.token_type,
    },
  };
}

export async function deleteTestUser(userId: string): Promise<void> {
  const admin = createAdminClient();

  // Delete from public.users first (foreign key constraint)
  await admin.from('room_members').delete().eq('user_id', userId);
  await admin.from('swipes').delete().eq('user_id', userId);
  await admin.from('users').delete().eq('id', userId);

  // Delete auth user
  const { error } = await admin.auth.admin.deleteUser(userId);
  if (error) {
    console.warn(`Failed to delete auth user ${userId}: ${error.message}`);
  }
}

export async function cleanupTestRooms(hostId: string): Promise<void> {
  const admin = createAdminClient();

  // Get rooms hosted by this user
  const { data: rooms } = await admin.from('rooms').select('id').eq('host_id', hostId);

  if (rooms) {
    for (const room of rooms) {
      await admin.from('matches').delete().eq('room_id', room.id);
      await admin.from('swipes').delete().eq('room_id', room.id);
      await admin.from('room_movies').delete().eq('room_id', room.id);
      await admin.from('room_members').delete().eq('room_id', room.id);
      await admin.from('rooms').delete().eq('id', room.id);
    }
  }
}
