import * as React from 'npm:react@18.3.1'
import {
  Body, Container, Head, Heading, Html, Preview, Section, Text, Hr,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

interface Props {
  projectName?: string
  signupEmail?: string
  plan?: string
  totalSignups?: number
  dashboardUrl?: string
}

const NewWaitlistSignupEmail = ({
  projectName = 'your project',
  signupEmail = 'someone@example.com',
  plan = 'free',
  totalSignups,
  dashboardUrl = 'https://useroath.com/dashboard',
}: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>New {plan === 'paid' ? 'paid' : ''} waitlist signup on {projectName}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>You have a new waitlist signup 🎉</Heading>
        <Text style={text}>
          Someone just joined the waitlist for <strong>{projectName}</strong>.
        </Text>
        <Section style={card}>
          <Text style={cardLabel}>Email</Text>
          <Text style={cardValue}>{signupEmail}</Text>
          <Hr style={hr} />
          <Text style={cardLabel}>Tier</Text>
          <Text style={cardValue}>
            {plan === 'paid' ? '⭐ Paid ($1 priority)' : 'Free'}
          </Text>
          {typeof totalSignups === 'number' && (
            <>
              <Hr style={hr} />
              <Text style={cardLabel}>Total signups so far</Text>
              <Text style={cardValue}>{totalSignups}</Text>
            </>
          )}
        </Section>
        <Text style={text}>
          View all signups and analytics in your{' '}
          <a href={dashboardUrl} style={link}>UserOath dashboard</a>.
        </Text>
        <Text style={footer}>UserOath — Verified users, not fake signups.</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: NewWaitlistSignupEmail,
  subject: (data: Record<string, any>) =>
    `New ${data?.plan === 'paid' ? 'paid ' : ''}signup on ${data?.projectName ?? 'your waitlist'}`,
  displayName: 'New waitlist signup (creator notification)',
  previewData: {
    projectName: 'My SaaS',
    signupEmail: 'jane@example.com',
    plan: 'paid',
    totalSignups: 42,
    dashboardUrl: 'https://useroath.com/dashboard',
  },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Inter, Arial, sans-serif' }
const container = { padding: '32px 24px', maxWidth: '560px', margin: '0 auto' }
const h1 = { fontSize: '22px', fontWeight: 600, color: '#0a0a0a', margin: '0 0 16px' }
const text = { fontSize: '15px', color: '#404040', lineHeight: '1.6', margin: '0 0 16px' }
const card = { backgroundColor: '#f7faf9', border: '1px solid #e6efeb', borderRadius: '8px', padding: '20px', margin: '20px 0' }
const cardLabel = { fontSize: '12px', color: '#737373', margin: '0 0 4px', textTransform: 'uppercase' as const, letterSpacing: '0.04em' }
const cardValue = { fontSize: '15px', color: '#0a0a0a', margin: '0 0 12px', fontWeight: 500 }
const hr = { borderColor: '#e6efeb', margin: '8px 0' }
const link = { color: 'hsl(160, 84%, 39%)', textDecoration: 'underline' }
const footer = { fontSize: '12px', color: '#999', margin: '32px 0 0' }