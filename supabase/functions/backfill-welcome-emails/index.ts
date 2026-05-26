import { createClient } from 'npm:@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-internal-secret',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders })

  const INTERNAL_SECRET = Deno.env.get('INTERNAL_FUNCTION_SECRET')
  if (!INTERNAL_SECRET || req.headers.get('x-internal-secret') !== INTERNAL_SECRET) {
    return json({ error: 'unauthorized' }, 401)
  }

  const url = Deno.env.get('SUPABASE_URL')!
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  const anonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVoeWV1eWp6dmhpd3V6YmF1dXdlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzYwODE2NDQsImV4cCI6MjA5MTY1NzY0NH0.xqvcNSttf_0wP-sAFCSN6izlkJ-3Exn3eX8E5q2k4P8'
  const supabase = createClient(url, serviceKey)

  let body: any = {}
  try { body = await req.json() } catch {}
  const { testEmail, dryRun, projectId: testProjectId, projectName: testProjectName } = body || {}

  // Build recipient list
  let recipients: { email: string; projectId: string | null; projectName: string }[] = []

  if (testEmail) {
    let pname = testProjectName || ''
    if (!pname && testProjectId) {
      const { data: p } = await supabase.from('projects').select('name').eq('id', testProjectId).maybeSingle()
      pname = p?.name || ''
    }
    recipients = [{ email: String(testEmail).toLowerCase(), projectId: testProjectId || null, projectName: pname || 'our community' }]
  } else {
    const { data: signups, error } = await supabase
      .from('waitlist_signups')
      .select('email, project_id')
      .order('created_at', { ascending: true })
    if (error) return json({ error: error.message }, 500)

    const projectIds = Array.from(new Set((signups || []).map((s) => s.project_id).filter(Boolean)))
    const nameMap: Record<string, string> = {}
    if (projectIds.length) {
      const { data: projects } = await supabase
        .from('projects')
        .select('id, name')
        .in('id', projectIds)
      for (const p of projects || []) nameMap[p.id] = p.name || 'the waitlist'
    }

    // Dedupe per (email, project) so resend uses same idempotency key as the original
    const seen = new Set<string>()
    for (const s of signups || []) {
      const key = `${s.email}|${s.project_id || ''}`
      if (seen.has(key)) continue
      seen.add(key)
      recipients.push({
        email: String(s.email).toLowerCase(),
        projectId: s.project_id,
        projectName: nameMap[s.project_id || ''] || 'the waitlist',
      })
    }
  }

  if (dryRun) return json({ count: recipients.length, recipients })

  let sent = 0, failed = 0
  const errors: string[] = []

  for (const r of recipients) {
    try {
      // Unique idempotency key so the backfill actually re-sends even if the
      // original welcome was previously delivered.
      const stamp = new Date().toISOString().slice(0, 10)
      const idem = `welcome-backfill-${stamp}-${r.projectId || 'na'}-${r.email}`
      const resp = await fetch(`${url}/functions/v1/send-transactional-email`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${anonKey}`,
          apikey: anonKey,
        },
        body: JSON.stringify({
          templateName: 'welcome-to-community',
          recipientEmail: r.email,
          idempotencyKey: idem,
          from: `Abhay <abhay@useroath.com>`,
          replyTo: 'abhay@useroath.com',
          templateData: { projectName: r.projectName },
        }),
      })
      const txt = await resp.text()
      if (!resp.ok) { failed++; errors.push(`${r.email}: ${resp.status} ${txt.slice(0,200)}`) }
      else sent++
    } catch (e: any) {
      failed++
      errors.push(`${r.email}: ${e?.message || 'unknown'}`)
    }
  }

  return json({ success: true, total: recipients.length, sent, failed, errors: errors.slice(0, 20) })
})

function json(data: any, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}