import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const enquiry = z.object({
  firstName: z.string().trim().min(1).max(100),
  lastName: z.string().trim().max(100),
  phone: z.string().trim().min(1).max(50),
  email: z.string().trim().max(254).pipe(z.email()),
  message: z.string().trim().max(5000),
});

export const sendContactEnquiry = createServerFn({ method: "POST" })
  .validator((form: FormData) => enquiry.parse(Object.fromEntries(form)))
  .handler(async ({ data }) => {
    const url = process.env["PABBLY_CONTACT_WEBHOOK_URL"];
    if (!url) throw new Error("Contact webhook is not configured.");

    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
      redirect: "error",
      signal: AbortSignal.timeout(10000),
    }).catch(() => {
      throw new Error("Contact webhook could not be reached.");
    });
    if (!response.ok) throw new Error(`Contact webhook returned HTTP ${response.status}.`);
  });
