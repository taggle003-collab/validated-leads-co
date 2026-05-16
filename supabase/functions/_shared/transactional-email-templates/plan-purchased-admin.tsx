import * as React from 'npm:react@18.3.1'
import {
  Body, Container, Head, Heading, Html, Preview, Section, Text, Hr,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

interface Props {
  plan?: string
  buyerEmail?: string
  amount?: string
  projectName?: string
  providerId?: string
  dashboardUrl?: string
}

const PlanPurchasedAdminEmail = ({
  plan = 'pro',
  buyerEmail = 'someone@example.com',
  amount = '$0',
  projectName,
  providerId,
  dashboardUrl = 'https://useroath.com/dashboard/admin',
}: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>New {plan} purchase by {buyerEmail}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>💸 New {plan} purchase</Heading>
        <Text style={text}>A new payment just came through on UserOath.</Text>
        <Section style={card}>
          <Text style={cardLabel}>Plan</Text>
          <Text style={cardValue}>{plan.toUpperCase()}</Text>
          <Hr style={hr} />
          <Text style={cardLabel}>Buyer</Text>
          <Text style={cardValue}>{buyerEmail}</Text>
          <Hr style={hr} />
          <Text style={cardLabel}>Amount</Text>
          <Text style={cardValue}>{amount}</Text>
          {projectName && (
            <>
              <Hr style={hr} />
              <Text style={cardLabel}>Project</Text>
              <Text style={cardValue}>{projectName}</Text>
            </>
          )}
          {providerId && (
            <>
              <Hr style={hr} />
              <Text style={cardLabel}>Payment ID</Text>
              <Text style={cardValueMono}>{providerId}</Text>
            </>
          )}
        </Section>
        <Text style={text}>
          See all notifications in the{' '}
          <a href={dashboardUrl} style={link}>admin panel</a>.
        </Text>
        <Text style={footer}>UserOath admin notifications.</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: PlanPurchasedAdminEmail,
  subject: (data: Record<string, any>) =>
    `💸 New ${data?.plan ?? 'plan'} purchase — ${data?.amount ?? ''}`.trim(),
  displayName: 'Plan purchased (admin notification)',
  previewData: {
    plan: 'lifetime',
    buyerEmail: 'jane@example.com',
    amount: '$99',
    projectName: 'Acme',
    providerId: 'pay_0Net123',
    dashboardUrl: 'https://useroath.com/dashboard/admin',
  },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Inter, Arial, sans-serif' }
const container = { padding: '32px 24px', maxWidth: '560px', margin: '0 auto' }
const h1 = { fontSize: '22px', fontWeight: 600, color: '#0a0a0a', margin: '0 0 16px' }
const text = { fontSize: '15px', color: '#404040', lineHeight: '1.6', margin: '0 0 16px' }
const card = { backgroundColor: '#f7faf9', border: '1px solid #e6efeb', borderRadius: '8px', padding: '20px', margin: '20px 0' }
const cardLabel = { fontSize: '12px', color: '#737373', margin: '0 0 4px', textTransform: 'uppercase' as const, letterSpacing: '0.04em' }
const cardValue = { fontSize: '15px', color: '#0a0a0a', margin: '0 0 12px', fontWeight: 500 }
const cardValueMono = { fontSize: '13px', color: '#0a0a0a', margin: '0 0 12px', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }
const hr = { borderColor: '#e6efeb', margin: '8px 0' }
const link = { color: 'hsl(160, 84%, 39%)', textDecoration: 'underline' }
const footer = { fontSize: '12px', color: '#999', margin: '32px 0 0' }