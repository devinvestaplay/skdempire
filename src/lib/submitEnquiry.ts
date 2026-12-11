export type PublicEnquirySource =
  | "GENERAL_ENQUIRY"
  | "PROJECT_ENQUIRY"
  | "BROCHURE_DOWNLOAD"
  | "CONTACT_FORM"
  | "OTHER";

export interface EnquiryPayload {
  fullName: string;
  email: string;
  mobile: string;
  project: string;
  projectSlug?: string;
  message: string;
  consent: boolean;
  source?: PublicEnquirySource;
  brochureTitle?: string;
  idempotencyKey?: string;
  website?: string;
}

export type EnquirySubmitResult =
  | { status: "success"; message: string; id?: string }
  | {
      status: "duplicate";
      code: "PROJECT_ENQUIRY_ALREADY_SUBMITTED";
      message: string;
      eligibleAgainAt?: string;
    }
  | { status: "unconfigured"; message: string }
  | { status: "error"; message: string };

export async function submitEnquiry(
  payload: EnquiryPayload
): Promise<EnquirySubmitResult> {
  const endpoint =
    process.env.NEXT_PUBLIC_ENQUIRY_ENDPOINT || "/api/enquiries";

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errData = (await response.json().catch(() => ({}))) as {
        code?: string;
        message?: string | string[];
        eligibleAgainAt?: string;
      };
      const serverMsg = Array.isArray(errData.message)
        ? errData.message.join(", ")
        : errData.message;

      if (
        response.status === 409 &&
        errData.code === "PROJECT_ENQUIRY_ALREADY_SUBMITTED"
      ) {
        return {
          status: "duplicate",
          code: "PROJECT_ENQUIRY_ALREADY_SUBMITTED",
          message:
            serverMsg ||
            "You have already submitted an enquiry for this project today.",
          eligibleAgainAt: errData.eligibleAgainAt,
        };
      }

      return {
        status: "error",
        message:
          serverMsg ||
          "We could not complete your request right now. Please try again shortly.",
      };
    }

    const data = (await response.json().catch(() => ({}))) as { id?: string };

    return {
      status: "success",
      id: data.id,
      message: "Thank you for your enquiry. Our team will contact you shortly.",
    };
  } catch {
    return {
      status: "error",
      message:
        "Network error while sending your enquiry. Please check your connection and try again.",
    };
  }
}
