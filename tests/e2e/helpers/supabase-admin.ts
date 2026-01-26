import { createClient, SupabaseClient, User, Session } from '@supabase/supabase-js';

let adminClient: SupabaseClient | null = null;

export function createAdminClient(): SupabaseClient {
  if (adminClient) return adminClient;

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error(
      'Missing required environment variables: NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY'
    );
  }

  if (serviceRoleKey === 'your_supabase_service_role_key') {
    throw new Error(
      'SUPABASE_SERVICE_ROLE_KEY is still set to placeholder value. Please update .env.local with your actual service role key from Supabase Dashboard → Settings → API'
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

export interface TestUserResult {
  user: User;
  session: Session;
}

export async function createTestUser(email: string, password: string): Promise<TestUserResult> {
  const admin = createAdminClient();

  // Create auth user with email confirmed
  const { data: authData, error: createError } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });

  if (createError) {
    throw new Error(`Failed to create test user: ${createError.message}`);
  }

  if (!authData.user) {
    throw new Error('Failed to create test user: No user returned');
  }

  // Create user profile in the users table
  const { error: profileError } = await admin.from('users').insert({
    id: authData.user.id,
    display_name: email.split('@')[0],
  });

  if (profileError) {
    // Clean up auth user if profile creation fails
    await admin.auth.admin.deleteUser(authData.user.id);
    throw new Error(`Failed to create user profile: ${profileError.message}`);
  }

  // Sign in to get a session with tokens
  const { data: sessionData, error: signInError } = await admin.auth.signInWithPassword({
    email,
    password,
  });

  if (signInError || !sessionData.session) {
    // Clean up if sign in fails
    await admin.from('users').delete().eq('id', authData.user.id);
    await admin.auth.admin.deleteUser(authData.user.id);
    throw new Error(`Failed to sign in test user: ${signInError?.message || 'No session returned'}`);
  }

  return {
    user: authData.user,
    session: sessionData.session,
  };
}

export async function deleteTestUser(userId: string): Promise<void> {
  const admin = createAdminClient();

  // Delete user profile first (foreign key constraint)
  await admin.from('users').delete().eq('id', userId);

  // Delete room memberships
  await admin.from('room_members').delete().eq('user_id', userId);

  // Delete any rooms created by this user
  await admin.from('rooms').delete().eq('host_id', userId);

  // Delete swipes
  await admin.from('swipes').delete().eq('user_id', userId);

  // Delete auth user
  const { error } = await admin.auth.admin.deleteUser(userId);

  if (error) {
    console.warn(`Warning: Failed to delete auth user ${userId}: ${error.message}`);
  }
}

export async function cleanupTestUsers(emails: string[]): Promise<void> {
  const admin = createAdminClient();

  for (const email of emails) {
    try {
      // Find user by email
      const { data: users } = await admin.auth.admin.listUsers();
      const user = users?.users?.find((u) => u.email === email);

      if (user) {
        await deleteTestUser(user.id);
      }
    } catch (error) {
      console.warn(`Warning: Failed to cleanup test user ${email}:`, error);
    }
  }
}
