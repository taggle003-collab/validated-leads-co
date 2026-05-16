import { createClient } from 'npm:@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

function generateToken(): string {
  const bytes = new Uint8Array(32)
  crypto.getRandomValues(bytes)
  return Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join('')
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders })

  try {
    const { email, origin } = await req.json()
    const normalized = String(email || '').trim().toLowerCase()
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
    if (!normalized || normalized.length > 254 || !emailRe.test(normalized)) {
      return new Response(JSON.stringify({ ok: false, error: 'invalid_email' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const sb = createClient(supabaseUrl, serviceKey)

    // Find existing token, else create one
    const { data: existing } = await sb
      .from('email_unsubscribe_tokens')
      .select('token')
      .eq('email', normalized)
      .limit(1)
      .maybeSingle()

    let token = existing?.token as string | undefined
    if (!token) {
      token = generateToken()
      const { error: insErr } = await sb
        .from('email_unsubscribe_tokens')
        .insert({ email: normalized, token })
      if (insErr) {
        console.error('insert token failed', insErr)
        // Always respond ok to avoid leaking which emails exist
        return new Response(JSON.stringify({ ok: true }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }
    }

    const baseOrigin = (typeof origin === 'string' && origin.startsWith('http'))
      ? origin.replace(/\/+$/, '')
      : 'https://useroath.com'
    const unsubscribeUrl = `${baseOrigin}/email-unsubscribe?token=${encodeURIComponent(token)}`

    // Enqueue transactional email
    const resp = await fetch(`${supabaseUrl}/functions/v1/send-transactional-email`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${serviceKey}`,
        apikey: serviceKey,
      },
      body: JSON.stringify({
        templateName: 'unsubscribe-instructions',
        recipientEmail: normalized,
        // Deterministic key so repeated requests for the same email within the
        // dedup TTL are suppressed and cannot be used to flood an inbox.
        idempotencyKey: `unsub-link-${normalized}`,
        templateData: { unsubscribeUrl, recipient: normalized },
      }),
    })

    if (!resp.ok) {
      const txt = await resp.text()
      console.error('send-transactional-email failed', resp.status, txt)
    }

    // Always respond ok regardless to avoid email enumeration
    return new Response(JSON.stringify({ ok: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (e) {
    console.error('request-unsubscribe-link error', e)
    return new Response(JSON.stringify({ ok: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
