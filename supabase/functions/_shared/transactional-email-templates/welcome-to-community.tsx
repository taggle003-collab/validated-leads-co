import * as React from 'npm:react@18.3.1'
import {
  Body, Container, Head, Heading, Html, Preview, Text,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

interface Props {
  projectName?: string
}

const WelcomeToCommunityEmail = ({ projectName = 'the waitlist' }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Welcome to {projectName} — I read every reply</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>Welcome to the community 👋</Heading>
        <Text style={text}>Hey,</Text>
        <Text style={text}>
          Thanks for joining the waitlist for <strong>{projectName}</strong> — really
          glad to have you here.
        </Text>
        <Text style={text}>
          I'm Abhay, and I personally read every reply that lands in this inbox.
          So if you have feedback, questions, or just want to share what brought
          you in — hit reply and tell me. Even one line helps me build something
          you'll actually love.
        </Text>
        <Text style={text}>
          A few things I'd love to hear:
        </Text>
        <ul style={list}>
          <li style={listItem}>What problem are you hoping this solves for you?</li>
          <li style={listItem}>What have you tried before that didn't work?</li>
          <li style={listItem}>Anything you wish existed but doesn't yet?</li>
        </ul>
        <Text style={text}>
          You'll hear from me again when we have something worth showing you —
          no spam, no fluff.
        </Text>
        <Text style={signoff}>Welcome aboard,<br />Abhay</Text>
        <Text style={footer}>Sent personally from abhay@useroath.com</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: WelcomeToCommunityEmail,
  subject: (data: Record<string, any>) =>
    `Welcome to ${data?.projectName ?? 'the community'} — I read every reply`,
  displayName: 'Welcome to the community',
  previewData: { projectName: 'My SaaS' },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Georgia, "Times New Roman", serif' }
const container = { padding: '40px 28px', maxWidth: '560px', margin: '0 auto' }
const h1 = { fontSize: '26px', fontWeight: 400, color: '#0a0a0a', margin: '0 0 24px', fontStyle: 'italic' as const }
const text = { fontSize: '16px', color: '#262626', lineHeight: '1.7', margin: '0 0 18px' }
const list = { paddingLeft: '20px', margin: '0 0 18px', color: '#404040' }
const listItem = { fontSize: '15px', lineHeight: '1.7', marginBottom: '6px' }
const signoff = { fontSize: '16px', color: '#0a0a0a', margin: '32px 0 8px', lineHeight: '1.6' }
const footer = { fontSize: '12px', color: '#999', margin: '32px 0 0', fontFamily: 'Inter, Arial, sans-serif' }