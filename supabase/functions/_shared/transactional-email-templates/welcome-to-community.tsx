import * as React from 'npm:react@18.3.1'
import {
  Body, Container, Head, Heading, Hr, Html, Img, Preview, Section, Text,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

interface Props {
  projectName?: string
}

const LOGO_URL = 'https://uhyeuyjzvhiwuzbauuwe.supabase.co/storage/v1/object/public/project-logos/email%2Fuseroath-logo.png'
const HERO_URL = 'https://uhyeuyjzvhiwuzbauuwe.supabase.co/storage/v1/object/public/project-logos/email%2Fwelcome-hero.jpg'
const DIVIDER_URL = 'https://uhyeuyjzvhiwuzbauuwe.supabase.co/storage/v1/object/public/project-logos/email%2Fwelcome-divider.jpg'
const EMERALD = '#0d7a5f'

const WelcomeToCommunityEmail = (_props: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Welcome to UserOath — I read every reply</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={brandRow}>
          <Img src={LOGO_URL} alt="UserOath" width="28" height="28" style={logoImg} />
          <Text style={brandText}>UserOath</Text>
        </Section>

        <Img src={HERO_URL} alt="" width="560" height="280" style={hero} />

        <Section style={accentBar} />

        <Heading style={h1}>Welcome.</Heading>
        <Text style={lede}>
          Glad to have you here.
        </Text>

        <Text style={text}>
          I'm Abhay, founder of UserOath. I read every reply that lands in this inbox personally.
        </Text>
        <Text style={text}>
          If you have a minute, I'd love to hear from you:
        </Text>
        <ul style={list}>
          <li style={listItem}>What problem are you hoping this solves for you?</li>
          <li style={listItem}>What have you tried before that didn't work?</li>
          <li style={listItem}>Anything you wish existed but doesn't yet?</li>
        </ul>
        <Text style={text}>
          Just hit reply. Even one line genuinely helps me build something you'll love.
        </Text>

        <Img src={DIVIDER_URL} alt="" width="560" height="60" style={divider} />

        <Text style={signoff}>
          Warmly,<br />
          <span style={signature}>Abhay</span>
        </Text>
        <Text style={footer}>Founder, UserOath · abhay@useroath.com</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: WelcomeToCommunityEmail,
  subject: (data: Record<string, any>) =>
    `Welcome to UserOath — I read every reply`,
  displayName: 'Welcome to the community',
  previewData: { projectName: 'My SaaS' },
} satisfies TemplateEntry

const main = { backgroundColor: '#f7f5f0', fontFamily: 'Georgia, "Times New Roman", serif', margin: 0, padding: '32px 12px' }
const container = { backgroundColor: '#ffffff', padding: '0', maxWidth: '560px', margin: '0 auto', borderRadius: '6px', overflow: 'hidden' as const, border: '1px solid #ececec' }
const brandRow = { padding: '24px 32px 18px', display: 'flex' as const, alignItems: 'center' as const }
const logoImg = { display: 'inline-block', verticalAlign: 'middle' as const, marginRight: '10px' }
const brandText = { display: 'inline-block', fontSize: '15px', fontWeight: 500, color: EMERALD, letterSpacing: '0.02em', margin: 0, verticalAlign: 'middle' as const, fontFamily: 'Inter, Arial, sans-serif' }
const hero = { display: 'block', width: '100%', height: 'auto' as const, objectFit: 'cover' as const }
const accentBar = { height: '3px', backgroundColor: EMERALD, width: '48px', margin: '32px 32px 24px' }
const h1 = { fontSize: '34px', fontWeight: 400, color: '#0a0a0a', margin: '0 32px 8px', fontStyle: 'italic' as const, lineHeight: '1.15' }
const lede = { fontSize: '17px', color: EMERALD, margin: '0 32px 28px', fontStyle: 'italic' as const }
const text = { fontSize: '16px', color: '#262626', lineHeight: '1.7', margin: '0 32px 18px' }
const list = { paddingLeft: '20px', margin: '0 32px 18px', color: '#404040' }
const listItem = { fontSize: '15px', lineHeight: '1.75', marginBottom: '8px' }
const divider = { display: 'block', width: '100%', height: 'auto' as const, margin: '32px 0 8px', objectFit: 'cover' as const }
const signoff = { fontSize: '16px', color: '#0a0a0a', margin: '24px 32px 6px', lineHeight: '1.6' }
const signature = { fontFamily: 'Georgia, serif', fontStyle: 'italic' as const, fontSize: '22px', color: EMERALD }
const footer = { fontSize: '12px', color: '#9a9a9a', margin: '8px 32px 32px', fontFamily: 'Inter, Arial, sans-serif', letterSpacing: '0.02em' }