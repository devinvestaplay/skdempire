export interface EnquiryPayload {
  fullName: string;
  email: string;
  mobile: string;
  project: string;
  message: string;
  consent: boolean;
}

export type EnquirySubmitResult =
  | { status: "success"; message: string }
  | { status: "unconfigured"; message: string }
  | { status: "error"; message: string };

export async function submitEnquiry(
  payload: EnquiryPayload
): Promise<EnquirySubmitResult> {
  const endpoint = process.env.NEXT_PUBLIC_ENQUIRY_ENDPOINT;

  if (!endpoint) {
    return {
      status: "unconfigured",
      message:
        "Enquiry delivery is not yet connected to a live backend service. Please configure NEXT_PUBLIC_ENQUIRY_ENDPOINT or reach out via our official contact details.",
    };
  }

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      return {
        status: "error",
        message:
          "We could not complete your request right now. Please try again shortly.",
      };
    }

    return {
      status: "success",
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
