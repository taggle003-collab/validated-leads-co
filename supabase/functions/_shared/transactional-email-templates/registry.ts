/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'

export interface TemplateEntry {
  component: React.ComponentType<any>
  subject: string | ((data: Record<string, any>) => string)
  to?: string
  displayName?: string
  previewData?: Record<string, any>
}

import { template as newWaitlistSignup } from './new-waitlist-signup.tsx'
import { template as welcomeToCommunity } from './welcome-to-community.tsx'
import { template as unsubscribeInstructions } from './unsubscribe-instructions.tsx'

export const TEMPLATES: Record<string, TemplateEntry> = {
  'new-waitlist-signup': newWaitlistSignup,
  'welcome-to-community': welcomeToCommunity,
  'unsubscribe-instructions': unsubscribeInstructions,
}