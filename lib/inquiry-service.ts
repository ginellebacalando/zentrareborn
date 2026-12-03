import 'server-only';

import { createHash, randomUUID } from 'node:crypto';
import {
  AuditAction,
  AuditStatus,
  InquiryPriority,
  NotificationPriority,
  NotificationType,
  Prisma,
} from '@prisma/client';

import { createAuditLog, errorMetadata, getRequestContext } from '@/lib/audit';
import { enqueueInquiryReceived } from '@/lib/automation/inquiries';
import { PHILIPPINE_MOBILE_ERROR, philippineMobile } from '@/lib/phone-number';
import { prisma } from '@/lib/prisma';

const URGENT_PATTERN = /\b(asap|urgent|today|immediately|right away)\b/i;
const HOUR_MS = 60 * 60_000;
/** Abuse guards for the public form; real demand is far below these. */
const INQUIRY_LIMITS = {
  perEmailPerDay: 3,
  /** Per network address, in the table the staff sign-in limit uses. */
  perAddressPer15Minutes: 5,
  websitePerHour: 60,
} as const;

export class InquiryError extends Error {
  constructor(
    message: string,
    readonly status = 400,
  ) {
    super(message);
    this.name = 'InquiryError';
  }
}

/** Over-long values are refused with the limit, never cut short without telling the sender. */
function requiredText(value: unknown, label: string, maxLength = 255) {
  if (typeof value !== 'string' || !value.trim()) {
    throw new InquiryError(`${label} is required.`);
  }
  const text = value.trim();
  if (text.length > maxLength)
    throw new InquiryError(
      `${label} is too long: use ${maxLength.toLocaleString('en-PH')} characters or fewer.`,
    );
  return text;
}

function optionalText(value: unknown, label: string, maxLength = 255) {
  if (typeof value !== 'string' || !value.trim()) return null;
  const text = value.trim();
  if (text.length > maxLength)
    throw new InquiryError(
      `${label} is too long: use ${maxLength.toLocaleString('en-PH')} characters or fewer.`,
    );
  return text;
}

/** The form is only sent from this website: a post from another site is refused. */
function rejectCrossSite(request: Request) {
  if (
    request.headers.get('origin') !== new URL(request.url).origin ||
    request.headers.get('sec-fetch-site') === 'cross-site'
  )
    throw new InquiryError('Please send your inquiry from the Zion Events Place website.', 403);
}

/** Counts this attempt for the sender's network address; false once over the limit. */
async function allowFromAddress(ipAddress: string | null) {
  if (!ipAddress) return true;
  const key = createHash('sha256').update(`inquiry:address:${ipAddress}`).digest('hex');
  const rows = await prisma.$queryRaw<{ attempts: number }[]>`
    INSERT INTO zion_admin_rate_limits (key, attempts, "windowAt") VALUES (${key}, 1, NOW())
    ON CONFLICT (key) DO UPDATE SET attempts = CASE WHEN zion_admin_rate_limits."windowAt" < NOW() - INTERVAL '15 minutes' THEN 1 ELSE zion_admin_rate_limits.attempts + 1 END,
    "windowAt" = CASE WHEN zion_admin_rate_limits."windowAt" < NOW() - INTERVAL '15 minutes' THEN NOW() ELSE zion_admin_rate_limits."windowAt" END RETURNING attempts`;
  return (rows[0]?.attempts ?? 1) <= INQUIRY_LIMITS.perAddressPer15Minutes;
}

async function guardSubmission(email: string, ipAddress: string | null) {
  if (!(await allowFromAddress(ipAddress)))
    throw new InquiryError(
      'We received several messages from your connection just now. Please wait a few minutes and try again.',
      429,
    );
  const now = Date.now();
  const [fromEmail, lastHour] = await Promise.all([
    prisma.inquiry.count({
      where: { email, submittedAt: { gte: new Date(now - 24 * HOUR_MS) } },
    }),
    prisma.inquiry.count({ where: { submittedAt: { gte: new Date(now - HOUR_MS) } } }),
  ]);
  if (fromEmail >= INQUIRY_LIMITS.perEmailPerDay)
    throw new InquiryError(
      'We already received several messages from this email today. Our team will reply soon; you can also call or message us.',
      429,
    );
  if (lastHour >= INQUIRY_LIMITS.websitePerHour)
    throw new InquiryError(
      'We are receiving many messages right now. Please try again in a few minutes.',
      429,
    );
}

function inquiryReference() {
  const date = new Date().toISOString().slice(0, 10).replaceAll('-', '');
  return `INQ-${date}-${randomUUID().slice(0, 8).toUpperCase()}`;
}

function publicPriority(message: string) {
  return URGENT_PATTERN.test(message) ? InquiryPriority.HIGH : InquiryPriority.NORMAL;
}

async function recordSubmissionActivity(
  db: Prisma.TransactionClient,
  input: {
    inquiryId: string;
    reference: string;
    sourcePage: string;
    performedBy: string;
  },
) {
  return db.inquiryActivity.create({
    data: {
      inquiryId: input.inquiryId,
      action: 'submitted',
      description: `Inquiry ${input.reference} was submitted from ${input.sourcePage}.`,
      performedBy: input.performedBy,
    },
  });
}

export async function submitInquiry(request: Request) {
  rejectCrossSite(request);
  const body = (await request.json()) as Record<string, unknown>;
  // Honeypot: the form hides this field from people, so only automated posts fill it.
  if (typeof body.website === 'string' && body.website.trim())
    throw new InquiryError('Please check your inquiry details and try again.');
  const sourcePage = optionalText(body.sourcePage, 'Source page', 80) ?? 'contact_us';
  const fullName = requiredText(body.fullName ?? body.name, 'Full name', 180);
  const phoneNumber = requiredText(body.phoneNumber ?? body.phone, 'Phone number', 40);
  const email = requiredText(body.email, 'Email', 255).toLowerCase();
  const message = requiredText(body.message, 'Message', 3000);
  const eventInterest = optionalText(body.eventInterest ?? body.subject, 'Subject', 180);
  const packageInterest = optionalText(body.packageInterest, 'Package', 255);
  const preferredContactTime = optionalText(
    body.preferredContactTime,
    'Preferred contact time',
    100,
  );

  // A Philippine number must be a mobile number; other countries keep the form's own check.
  if (phoneNumber.replace(/\s/g, '').startsWith('+63') && !philippineMobile(phoneNumber))
    throw new InquiryError(PHILIPPINE_MOBILE_ERROR);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new InquiryError('Please enter a valid email address.');
  }

  if (message.length < 10) {
    throw new InquiryError('Please write your message before submitting.');
  }

  await guardSubmission(email, getRequestContext(request).ipAddress);

  const reference = inquiryReference();
  const priority = publicPriority(message);
  const { inquiry, notificationIds } = await prisma.$transaction(
    async (transaction) => {
      const created = await transaction.inquiry.create({
        data: {
          inquiryReference: reference,
          fullName,
          phoneNumber,
          email,
          preferredContactTime,
          message,
          eventInterest,
          packageInterest,
          sourcePage,
          priority,
        },
      });

      await recordSubmissionActivity(transaction, {
        inquiryId: created.id,
        reference,
        sourcePage,
        performedBy: fullName,
      });

      await transaction.notification.create({
        data: {
          title: 'New inquiry submitted',
          message: `New inquiry submitted by ${fullName}.`,
          type: NotificationType.INQUIRY,
          priority: NotificationPriority.MEDIUM,
          relatedModule: 'inquiries',
          relatedRecordId: created.id,
          source: sourcePage,
        },
      });

      // Outbox rows commit atomically with the inquiry: no inquiry without its notifications.
      const notificationIds = await enqueueInquiryReceived(transaction, created);

      return { inquiry: created, notificationIds };
    },
    { maxWait: 10_000, timeout: 15_000 },
  );

  await createAuditLog({
    userId: null,
    userName: fullName,
    userRole: 'PUBLIC',
    action: AuditAction.SUBMISSION,
    module: 'Inquiries',
    description: `${fullName} submitted inquiry ${reference}.`,
    status: AuditStatus.SUCCESS,
    ...getRequestContext(request),
    newValues: {
      inquiryReference: reference,
      email,
      phoneNumber,
      preferredContactTime,
      eventInterest,
      packageInterest,
      priority,
      sourcePage,
    },
  });

  return {
    id: inquiry.id,
    inquiryReference: reference,
    message: 'Your inquiry has been submitted successfully. Our team will contact you soon.',
    notificationIds,
  };
}

export function inquiryErrorResponse(error: unknown, fallback = 'Unable to process inquiry.') {
  if (error instanceof InquiryError) {
    return Response.json({ error: error.message }, { status: error.status });
  }

  if (error instanceof SyntaxError) {
    return Response.json({ error: 'The request body is invalid.' }, { status: 400 });
  }

  console.error(fallback, errorMetadata(error));
  return Response.json({ error: fallback }, { status: 500 });
}
