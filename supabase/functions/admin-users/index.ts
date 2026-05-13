import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { getRestrictedCorsHeaders } from "../_shared/cors.ts";

// 🔒 SEGURANÇA [V-2]: validação de email e password mínima (CWE-521)
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
function validEmail(e: unknown): e is string {
  return typeof e === 'string' && e.length <= 254 && EMAIL_RE.test(e);
}
function validPassword(p: unknown): p is string {
  // mínimo 8, máximo 128, pelo menos 1 letra e 1 dígito
  return typeof p === 'string' && p.length >= 8 && p.length <= 128
    && /[A-Za-z]/.test(p) && /\d/.test(p);
}
function validName(n: unknown): n is string | undefined {
  return n === undefined || (typeof n === 'string' && n.length <= 100);
}

Deno.serve(async (req) => {
  const corsHeaders = await getRestrictedCorsHeaders(req);
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Verify the caller is a super_admin
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    )

    // Get the calling user from their JWT
    const supabaseUser = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: authHeader } } }
    )

    const { data: { user: caller }, error: authErr } = await supabaseUser.auth.getUser()
    if (authErr || !caller) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Check if caller is super_admin
    const { data: roleData } = await supabaseAdmin
      .from('user_roles')
      .select('role')
      .eq('user_id', caller.id)
      .eq('role', 'super_admin')
      .maybeSingle()

    if (!roleData) {
      return new Response(JSON.stringify({ error: 'Forbidden: super_admin required' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const body = await req.json()
    const { action } = body

    switch (action) {
      case 'list_users': {
        const { data, error } = await supabaseAdmin.auth.admin.listUsers({ perPage: 1000 })
        if (error) throw error
        const users = data.users.map(u => ({
          id: u.id,
          email: u.email,
          created_at: u.created_at,
          last_sign_in_at: u.last_sign_in_at,
          email_confirmed_at: u.email_confirmed_at,
          banned: u.banned_until ? (new Date(u.banned_until) > new Date()) : false,
          banned_until: u.banned_until,
          user_metadata: u.user_metadata,
        }))
        return new Response(JSON.stringify({ users }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }

      case 'create_user': {
        const { email, password, full_name } = body
        // 🔒 SEGURANÇA [V-2]: schema-validate antes de tocar no auth (Lei 2 + CWE-521)
        if (!validEmail(email)) {
          return new Response(JSON.stringify({ error: 'Email inválido' }), {
            status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          })
        }
        if (!validPassword(password)) {
          return new Response(JSON.stringify({ error: 'Password mínima de 8 caracteres com letras e números' }), {
            status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          })
        }
        if (!validName(full_name)) {
          return new Response(JSON.stringify({ error: 'Nome inválido' }), {
            status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          })
        }
        const { data, error } = await supabaseAdmin.auth.admin.createUser({
          email,
          password,
          email_confirm: true,
          user_metadata: { full_name: full_name || email },
        })
        if (error) throw error
        return new Response(JSON.stringify({ user: { id: data.user.id, email: data.user.email } }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }

      case 'delete_user': {
        const { user_id } = body
        if (!user_id) {
          return new Response(JSON.stringify({ error: 'user_id required' }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          })
        }
        // Prevent self-deletion
        if (user_id === caller.id) {
          return new Response(JSON.stringify({ error: 'Cannot delete yourself' }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          })
        }
        const { error } = await supabaseAdmin.auth.admin.deleteUser(user_id)
        if (error) throw error
        return new Response(JSON.stringify({ ok: true }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }

      case 'ban_user': {
        const { user_id, ban } = body
        if (!user_id) {
          return new Response(JSON.stringify({ error: 'user_id required' }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          })
        }
        if (user_id === caller.id) {
          return new Response(JSON.stringify({ error: 'Cannot ban yourself' }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          })
        }
        const banDuration = ban ? '876000h' : 'none' // 100 years or unban
        const { error } = await supabaseAdmin.auth.admin.updateUser(user_id, {
          ban_duration: banDuration,
        })
        if (error) throw error
        return new Response(JSON.stringify({ ok: true }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }

      case 'update_user': {
        const { user_id, email, password, full_name } = body
        if (!user_id) {
          return new Response(JSON.stringify({ error: 'user_id required' }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          })
        }
        // 🔒 SEGURANÇA [V-2]: valida cada campo opcional antes de aceitar (Lei 2)
        const updates: Record<string, unknown> = {}
        if (email !== undefined) {
          if (!validEmail(email)) {
            return new Response(JSON.stringify({ error: 'Email inválido' }), {
              status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            })
          }
          updates.email = email
        }
        if (password !== undefined) {
          if (!validPassword(password)) {
            return new Response(JSON.stringify({ error: 'Password mínima de 8 caracteres com letras e números' }), {
              status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            })
          }
          updates.password = password
        }
        if (full_name !== undefined) {
          if (!validName(full_name)) {
            return new Response(JSON.stringify({ error: 'Nome inválido' }), {
              status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            })
          }
          updates.user_metadata = { full_name }
        }
        const { error } = await supabaseAdmin.auth.admin.updateUser(user_id, updates)
        if (error) throw error
        return new Response(JSON.stringify({ ok: true }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }

      default:
        return new Response(JSON.stringify({ error: 'Unknown action' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
    }
  } catch (err) {
    console.error('[admin-users] error:', err)
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
