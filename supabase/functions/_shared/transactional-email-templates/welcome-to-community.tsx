import * as React from 'npm:react@18.3.1'
import {
  Body, Container, Head, Html, Img, Preview, Section, Text,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

interface Props {
  projectName?: string
  name?: string
}

const LOGO_URL = 'https://uhyeuyjzvhiwuzbauuwe.supabase.co/storage/v1/object/public/project-logos/email%2Fuseroath-logo.png'
const EMERALD = '#0d7a5f'

const WelcomeToCommunityEmail = ({ name }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Welcome to UserOath - I read every reply</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={brandRow}>
          <Img src={LOGO_URL} alt="UserOath" width="28" height="28" style={logoImg} />
          <Text style={brandText}>UserOath</Text>
        </Section>

        <Section style={accentBar} />

        <Text style={greeting}>Hi {name || 'there'},</Text>

        <Text style={text}>
          I want to tell you a quick story. Last year I launched a product I'd been working on for months. My waitlist looked massive on paper. I was excited.
        </Text>

        <Text style={text}>
          Then I actually sent the launch email. Barely anyone opened it. Most people didn't even remember signing up. My "huge waitlist" was mostly bots, dead emails, and people who joined just to get free stuff.
        </Text>

        <Text style={text}>
          That hit me hard. I'd spent all that time building something real, but I had no idea who actually cared.
        </Text>

        <Text style={text}>
          I started thinking about what would actually prove someone was serious. Not another click. Not another form fill. Something small but real. And I landed on one dollar. Just one dollar. It sounds almost stupid, but it changes everything. One dollar filters out the noise. The bots can't pay. The freebie hunters bounce. What's left is people who genuinely want what you're building.
        </Text>

        <Text style={text}>
          I looked around for a tool that did this simply. Everything I found was bloated. Funnel builders, fake countdown timers, "scarcity" widgets. I didn't want any of that. I just wanted a clean page where someone could pay a dollar and say "yeah, I'm in." So I built it myself. That's UserOath.
        </Text>

        <Text style={text}>
          So here's what happens next for you. You set up your waitlist, decide if you want the paid priority tier or just the free one, and that's it. You start collecting people who actually mean it. No fluff, no dark patterns, just real intent.
        </Text>

        <Text style={text}>
          Anyway, that's the story behind this. I would love to hear from you. What does your waitlist look like right now? Just hit reply. Even one line helps me make this better for you.
        </Text>

        <Section style={dividerBar} />

        <Text style={signoff}>
          Warmly,<br />
          <span style={signature}>Abhay</span>
        </Text>
        <Text style={footer}>Founder, UserOath - abhay@useroath.com</Text>
        <Text style={ps}>PS. Don't worry about length. I read every one.</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: WelcomeToCommunityEmail,
  subject: (data: Record<string, any>) =>
    `Welcome to UserOath - I read every reply`,
  displayName: 'Welcome to the community',
  previewData: { projectName: 'My SaaS', name: 'Henry' },
} satisfies TemplateEntry

const main = { backgroundColor: '#f7f5f0', fontFamily: 'Georgia, "Times New Roman", serif', margin: 0, padding: '32px 12px' }
const container = { backgroundColor: '#ffffff', padding: '0', maxWidth: '560px', margin: '0 auto', borderRadius: '6px', overflow: 'hidden' as const, border: '1px solid #ececec' }
const brandRow = { padding: '24px 32px 18px', display: 'flex' as const, alignItems: 'center' as const }
const logoImg = { display: 'inline-block', verticalAlign: 'middle' as const, marginRight: '10px' }
const brandText = { display: 'inline-block', fontSize: '15px', fontWeight: 500, color: EMERALD, letterSpacing: '0.02em', margin: 0, verticalAlign: 'middle' as const, fontFamily: 'Inter, Arial, sans-serif' }
const accentBar = { height: '3px', backgroundColor: EMERALD, width: '48px', margin: '32px 32px 24px' }
const greeting = { fontSize: '16px', color: '#262626', lineHeight: '1.7', margin: '0 32px 18px' }
const text = { fontSize: '16px', color: '#262626', lineHeight: '1.7', margin: '0 32px 18px' }
const list = { paddingLeft: '20px', margin: '0 32px 18px', color: '#404040' }
const listItem = { fontSize: '15px', lineHeight: '1.75', marginBottom: '8px' }
const question = { fontSize: '15px', fontWeight: 600, color: '#1a1a1a', margin: '24px 32px 8px', lineHeight: '1.5', fontFamily: 'Inter, Arial, sans-serif' }
const answer = { fontSize: '15px', color: '#404040', lineHeight: '1.75', margin: '0 32px 18px' }
const dividerBar = { height: '1px', backgroundColor: '#e0ded8', width: '100%', margin: '32px 0 8px' }
const signoff = { fontSize: '16px', color: '#0a0a0a', margin: '24px 32px 6px', lineHeight: '1.6' }
const signature = { fontFamily: 'Georgia, serif', fontStyle: 'italic' as const, fontSize: '22px', color: EMERALD }
const footer = { fontSize: '12px', color: '#9a9a9a', margin: '8px 32px 6px', fontFamily: 'Inter, Arial, sans-serif', letterSpacing: '0.02em' }
const ps = { fontSize: '14px', color: '#404040', margin: '12px 32px 32px', fontFamily: 'Georgia, "Times New Roman", serif', fontStyle: 'italic' as const }
