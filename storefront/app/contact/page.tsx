"use client";

import * as React from "react";
import { z } from "zod";
import { pagesConfig } from "@/config/pages";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StaticPageLayout } from "@/components/shared/StaticPageLayout";
import { useToast } from "@/components/shared/ToastProvider";

const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name."),
  email: z.string().trim().email("Enter a valid email address."),
  message: z.string().trim().min(10, "Message must be at least 10 characters."),
});

export default function ContactPage() {
  const { showToast } = useToast();
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [message, setMessage] = React.useState("");
  const [errors, setErrors] = React.useState<Record<string, string>>({});

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const parsed = contactSchema.safeParse({ name, email, message });
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        next[String(issue.path[0])] = issue.message;
      }
      setErrors(next);
      return;
    }
    setErrors({});
    setName("");
    setEmail("");
    setMessage("");
    showToast(pagesConfig.contact.successToast, "success");
  };

  return (
    <StaticPageLayout
      eyebrow={pagesConfig.contact.eyebrow}
      title={pagesConfig.contact.title}
      lead={pagesConfig.contact.lead}
      pathname="/contact"
    >
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-4 rounded-[2px] border border-gray-200 p-5"
      >
        <Input
          label={pagesConfig.contact.nameLabel}
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={errors.name}
        />
        <Input
          label={pagesConfig.contact.emailLabel}
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
        />
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="contact-message"
            className="text-xs font-semibold uppercase tracking-wider text-gray-900"
          >
            {pagesConfig.contact.messageLabel}
          </label>
          <textarea
            id="contact-message"
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full rounded-[2px] border border-gray-300 bg-white p-3 text-sm text-black focus:border-black"
          />
          {errors.message && (
            <p className="text-xs font-medium text-price-red">{errors.message}</p>
          )}
        </div>
        <Button type="submit" variant="primary">
          {pagesConfig.contact.submitLabel}
        </Button>
      </form>
    </StaticPageLayout>
  );
}
