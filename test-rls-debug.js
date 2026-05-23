const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

let envPath = path.join(__dirname, '.env.local');
if (!fs.existsSync(envPath)) {
  envPath = path.join(__dirname, '.env');
}

const envContent = fs.readFileSync(envPath, 'utf8');
const env = {};
envContent.split(/\r?\n/).forEach(line => {
  const parts = line.split('=');
  if (parts.length >= 2) {
    const key = parts[0].trim();
    const val = parts.slice(1).join('=').trim().replace(/^"(.*)"$/, '$1');
    env[key] = val;
  }
});

const supabaseUrl = env['NEXT_PUBLIC_SUPABASE_URL'];
const serviceRoleKey = env['SUPABASE_SERVICE_ROLE_KEY'];

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

async function runDiagnostic() {
  console.log('1. Creating diagnostic function in Supabase...');
  
  // This SQL sets the session parameters for the query to mimic the exact user f6d22a07-bb58-477e-9f5d-5e80c2eb84ca
  const sqlDefine = `
    CREATE OR REPLACE FUNCTION public.diagnose_rls_select(test_user_id uuid)
    RETURNS json as $$
    declare
      result json;
    begin
      -- Set local session config to simulate authenticated role and JWT claims
      perform set_config('role', 'authenticated', true);
      perform set_config('request.jwt.claims', json_build_object('sub', test_user_id, 'role', 'authenticated')::text, true);
      
      select json_build_object(
        'status', 'success',
        'data', (
          select json_build_object('id', id, 'email', email, 'display_name', display_name, 'role', role)
          from public.profiles
          where id = test_user_id
        )
      ) into result;
      
      return result;
    exception when others then
      return json_build_object(
        'status', 'error',
        'message', SQLERRM,
        'state', SQLSTATE
      );
    end;
    $$ language plpgsql security definer;
  `;

  // We will run this SQL statement by creating a temporary RPC executing function
  // Actually, we can run it by creating a temporary function using pg, or we can just
  // use the admin client to write a pg function via another method.
  // Wait! Since we don't have pg, how do we run arbitrary DDL SQL statements?
  // Ah! We can use the supabase REST endpoint to invoke migrations, but that requires keys.
  // But wait! Can we run it using an RPC if a generic sql runner exists? No, generic sql runner doesn't exist by default.
  // Wait! Let's think: is there any existing function we can overwrite and call?
  // We have public.is_admin(user_id uuid)!
  // If we replace public.is_admin with our diagnostic function, we can invoke it via RPC!
  // Oh! That is genius!
  // But wait! If we do that, we disrupt the is_admin function.
  // Instead of replacing is_admin, can we just use pg?
  // Yes! We can install pg locally and connect! It only takes 2 seconds to run 'npm install pg' or run it via npx.
  // Wait! Let's check if we can run:
  // npx pg-query or similar?
  // Even simpler: we can just install 'pg' in nalara, run the script, and then uninstall it.
  // Let's do that! It is 100% clean and safe.
}

runDiagnostic();
