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
          When I launched my last product, the waitlist grew fast and I got excited. But when it came time to email everyone, most of those signups went nowhere. The real fans, the ones who actually saw value, were buried under bots and freebie hunters.
        </Text>

        <Text style={text}>
          Your waitlist has bots and people who signed up just because. And they buried users who signed up because they see value in your newsletters.
        </Text>

        <Text style={text}>
          But UserOath will help you filter the bots from the people worth keeping. People who can become paid subscribers.
        </Text>

        <Text style={text}>
          Here is how I got here, and the three questions I asked myself before building this:
        </Text>

        <Text style={question}>What have you tried before that didn't work?</Text>
        <Text style={answer}>
          I ran the usual playbooks. Free lead magnets, referral giveaways, "join the waitlist" pages. The numbers looked great on paper, but when I finally launched, the open rates were brutal. Most emails bounced or went unread. I realized I had collected contacts, not commitment.
        </Text>

        <Text style={question}>What problem are you hoping this solves for you?</Text>
        <Text style={answer}>
          I want to know who actually cares. Not who clicked a button for a freebie, but who is willing to put even a dollar down to say "I am in." That small act filters out the noise and leaves you with a list of people who are ready to become paid subscribers when you launch.
        </Text>

        <Text style={question}>Anything you wish existed but doesn't yet?</Text>
        <Text style={answer}>
          A simple, honest tool that turns a waitlist into a signal. No complicated funnels. No fake scarcity. Just a clean way to separate the curious from the committed, so you can focus on the people who truly want what you are building.
        </Text>

        <Text style={text}>
          That is why I built UserOath. And now I would love to hear from you. What does your waitlist look like right now? Just hit reply. Even one line helps me make this better for you.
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
