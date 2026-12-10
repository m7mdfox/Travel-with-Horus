import { randomInt } from "node:crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ACCOMMODATION_TIERS, INTERESTS } from "@/lib/inquiry";

const REFERENCE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

type InquiryInput = {
  fullName: string;
  email: string;
  phone: string;
  travelers: number;
  preferredDates: string;
  durationDays: number;
  interests: string[];
  accommodationTier: string;
  notes: string | null;
};

type InquiryReceipt = {
  id: string;
  reference: string;
  status: string;
  fullName: string;
  email: string;
  phone: string;
  travelers: number;
  preferredDates: string;
  durationDays: number;
  interests: string[];
  accommodationTier: string;
  notes: string | null;
  createdAt: string;
};

function makeReference() {
  let suffix = "";
  for (let i = 0; i < 4; i += 1) {
    suffix += REFERENCE_ALPHABET[randomInt(REFERENCE_ALPHABET.length)];
  }
  return `TWH-CUSTOM-${suffix}`;
}

function validate(body: unknown): InquiryInput {
  if (!body || typeof body !== "object") throw new HttpError(400, "Invalid request body.");
  const raw = body as Record<string, unknown>;
  const str = (value: unknown) => (typeof value === "string" ? value.trim() : "");

  const fullName = str(raw.fullName);
  if (fullName.length < 2 || fullName.length > 100) {
    throw new HttpError(400, "Please enter your full name (2–100 characters).");
  }

  const email = str(raw.email);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 160) {
    throw new HttpError(400, "Please enter a valid email address.");
  }

  const phone = str(raw.phone);
  if (phone.replace(/\D/g, "").length < 6 || phone.length > 30) {
    throw new HttpError(400, "Please enter a valid phone number.");
  }

  const travelers = Number(raw.travelers);
  if (!Number.isInteger(travelers) || travelers < 1 || travelers > 30) {
    throw new HttpError(400, "Travellers must be a whole number between 1 and 30.");
  }

  const preferredDates = str(raw.preferredDates);
  if (preferredDates.length < 2 || preferredDates.length > 80) {
    throw new HttpError(400, "Please choose when you would like to travel.");
  }

  const durationDays = Number(raw.durationDays);
  if (!Number.isInteger(durationDays) || durationDays < 2 || durationDays > 30) {
    throw new HttpError(400, "Journey length must be a whole number between 2 and 30 days.");
  }

  const interests = Array.isArray(raw.interests)
    ? Array.from(
        new Set(
          raw.interests.filter(
            (value): value is string =>
              typeof value === "string" &&
              (INTERESTS as readonly string[]).includes(value.toLowerCase()),
          ),
        ),
      ).map((value) => value.toLowerCase())
    : [];
  if (interests.length === 0) {
    throw new HttpError(400, "Select at least one region or experience.");
  }

  const accommodationTier = str(raw.accommodationTier).toLowerCase();
  if (!(ACCOMMODATION_TIERS as readonly string[]).includes(accommodationTier)) {
    throw new HttpError(400, "Please choose an accommodation style.");
  }

  const rawNotes = str(raw.notes);
  if (rawNotes.length > 1200) {
    throw new HttpError(400, "Notes must be 1200 characters or fewer.");
  }

  return {
    fullName,
    email,
    phone,
    travelers,
    preferredDates,
    durationDays,
    interests,
    accommodationTier,
    notes: rawNotes || null,
  };
}

export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  let input: InquiryInput;
  try {
    input = validate(payload);
  } catch (error) {
    if (error instanceof HttpError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json({ error: "Could not read the request." }, { status: 400 });
  }

  try {
    const inquiry = await prisma.$transaction(async (tx) => {
      let reference = "";
      for (let attempt = 0; attempt < 8; attempt += 1) {
        const candidate = makeReference();
        const taken = await tx.customInquiry.findUnique({ where: { reference: candidate } });
        if (!taken) {
          reference = candidate;
          break;
        }
      }
      if (!reference) {
        throw new HttpError(503, "Could not allocate a reference. Please try again.");
      }

      return tx.customInquiry.create({
        data: {
          reference,
          fullName: input.fullName,
          email: input.email,
          phone: input.phone,
          travelers: input.travelers,
          preferredDates: input.preferredDates,
          durationDays: input.durationDays,
          interests: JSON.stringify(input.interests),
          accommodationTier: input.accommodationTier,
          notes: input.notes,
          status: "new",
        },
      });
    });

    const receipt: InquiryReceipt = {
      id: inquiry.id,
      reference: inquiry.reference,
      status: inquiry.status,
      fullName: inquiry.fullName,
      email: inquiry.email,
      phone: inquiry.phone,
      travelers: inquiry.travelers,
      preferredDates: inquiry.preferredDates,
      durationDays: inquiry.durationDays,
      interests: input.interests,
      accommodationTier: inquiry.accommodationTier,
      notes: inquiry.notes,
      createdAt: inquiry.createdAt.toISOString(),
    };

    return NextResponse.json(
      {
        inquiry: receipt,
        message: "Inquiry received. Horus will reply with a private proposal within 24 hours.",
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof HttpError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("POST /api/inquiries failed", error);
    return NextResponse.json(
      { error: "We could not save the inquiry. Please try again." },
      { status: 500 },
    );
  }
}
