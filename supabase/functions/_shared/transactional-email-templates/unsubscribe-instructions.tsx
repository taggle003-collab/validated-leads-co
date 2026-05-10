/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import {
  Body, Button, Container, Head, Heading, Html, Link, Preview, Text,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

interface Props {
  unsubscribeUrl?: string
  recipient?: string
}

const UnsubscribeInstructionsEmail = ({ unsubscribeUrl = '#', recipient = '' }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Confirm your unsubscribe from UserOath</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>Unsubscribe from UserOath</Heading>
        <Text style={text}>Hi,</Text>
        <Text style={text}>
          You requested to manage your email preferences for <strong>{recipient}</strong>.
          Click the button below to confirm and stop receiving emails from UserOath.
        </Text>
        <Button href={unsubscribeUrl} style={button}>Confirm unsubscribe</Button>
        <Text style={small}>
          Or copy this link into your browser:<br />
          <Link href={unsubscribeUrl} style={link}>{unsubscribeUrl}</Link>
        </Text>
        <Text style={footer}>
          If you didn't request this, you can safely ignore this email.
        </Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: UnsubscribeInstructionsEmail,
  subject: 'Confirm your unsubscribe from UserOath',
  displayName: 'Unsubscribe instructions',
  previewData: { unsubscribeUrl: 'https://useroath.com/email-unsubscribe?token=demo', recipient: 'you@example.com' },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Inter, Arial, sans-serif' }
const container = { padding: '40px 28px', maxWidth: '560px', margin: '0 auto' }
const h1 = { fontSize: '24px', fontWeight: 600, color: '#0a0a0a', margin: '0 0 24px' }
const text = { fontSize: '16px', color: '#262626', lineHeight: '1.7', margin: '0 0 18px' }
const button = { backgroundColor: 'hsl(160, 84%, 39%)', color: '#ffffff', padding: '12px 24px', borderRadius: '8px', textDecoration: 'none', fontSize: '15px', fontWeight: 600, display: 'inline-block', margin: '8px 0 24px' }
const small = { fontSize: '13px', color: '#6b7280', lineHeight: '1.6', margin: '0 0 24px', wordBreak: 'break-all' as const }
const link = { color: 'hsl(160, 84%, 39%)' }
const footer = { fontSize: '12px', color: '#999', margin: '32px 0 0' }
