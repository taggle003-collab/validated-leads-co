import { createClient } from 'npm:@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders })

  // Require an internal shared secret. This function is intended to be invoked
  // server-to-server only (e.g. from other edge functions / trusted backends).
  const internalSecret = Deno.env.get('INTERNAL_FUNCTION_SECRET')
  if (!internalSecret) {
    console.error('INTERNAL_FUNCTION_SECRET is not configured')
    return json({ error: 'server misconfigured' }, 500)
  }
  const provided = req.headers.get('x-internal-secret') || ''
  if (provided.length !== internalSecret.length) {
    return json({ error: 'unauthorized' }, 401)
  }
  // Constant-time compare
  let mismatch = 0
  for (let i = 0; i < internalSecret.length; i++) {
    mismatch |= provided.charCodeAt(i) ^ internalSecret.charCodeAt(i)
  }
  if (mismatch !== 0) {
    return json({ error: 'unauthorized' }, 401)
  }

  const url = Deno.env.get('SUPABASE_URL')!
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  const supabase = createClient(url, serviceKey)

  let body: any
  try { body = await req.json() } catch {
    return json({ error: 'invalid json' }, 400)
  }
  const { projectId, signupEmail, plan } = body || {}
  if (!projectId || !signupEmail) return json({ error: 'missing fields' }, 400)

  // Defense-in-depth: only notify for signups that actually exist.
  const { data: existingSignup } = await supabase
    .from('waitlist_signups')
    .select('id')
    .eq('project_id', projectId)
    .eq('email', String(signupEmail).toLowerCase())
    .maybeSingle()
  if (!existingSignup) return json({ error: 'signup not found' }, 404)

  // Look up project + owner
  const { data: project } = await supabase
    .from('projects')
    .select('id, name, user_id, tagline, description')
    .eq('id', projectId)
    .maybeSingle()

  if (!project) return json({ error: 'project not found' }, 404)

  // Resolve creator email from user_roles
  let creatorEmail: string | null = null
  if (project.user_id) {
    const { data: roleRow } = await supabase
      .from('user_roles')
      .select('email')
      .eq('user_id', project.user_id)
      .maybeSingle()
    if (roleRow?.email) creatorEmail = roleRow.email
  }

  // Count total signups (best-effort)
  const { count: totalSignups } = await supabase
    .from('waitlist_signups')
    .select('id', { count: 'exact', head: true })
    .eq('project_id', projectId)

  const projectName = project.name || 'your project'
  const dashboardUrl = 'https://useroath.com/dashboard'

  // Fire both emails (non-blocking on individual failures)
  const sends: Promise<unknown>[] = []

  if (creatorEmail) {
    sends.push(
      supabase.functions.invoke('send-transactional-email', {
        body: {
          templateName: 'new-waitlist-signup',
          recipientEmail: creatorEmail,
          idempotencyKey: `waitlist-notif-${projectId}-${signupEmail}`,
          from: `UserOath <notifications@useroath.com>`,
          replyTo: 'abhay@useroath.com',
          templateData: {
            projectName,
            signupEmail,
            plan: plan || 'free',
            totalSignups: totalSignups ?? undefined,
            dashboardUrl,
          },
        },
      })
    )
  }

  // Welcome email to the new signup, from Abhay
  sends.push(
    supabase.functions.invoke('send-transactional-email', {
      body: {
        templateName: 'welcome-to-community',
        recipientEmail: signupEmail,
        idempotencyKey: `waitlist-welcome-${projectId}-${signupEmail}`,
        from: `Abhay <abhay@useroath.com>`,
        replyTo: 'abhay@useroath.com',
        templateData: { projectName },
      },
    })
  )

  const results = await Promise.allSettled(sends)
  const failed = results.filter((r) => r.status === 'rejected').length

  return json({ success: true, sent: results.length - failed, failed, creator_notified: !!creatorEmail })
})

function json(data: any, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}