"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronDown, Instagram, Twitter, Youtube } from "lucide-react";
import { z } from "zod";
import { footerSections } from "@/config/nav";
import { shellConfig } from "@/config/shell";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/shared/ToastProvider";
import { FooterWordmark } from "./FooterWordmark";

const emailSchema = z.string().trim().email();

const socialIcons: Record<string, React.ElementType> = {
  instagram: Instagram,
  twitter: Twitter,
  youtube: Youtube,
};

/**
 * Responsive storefront footer with mobile accordion, desktop link grid, newsletter signup, and payment badges.
 */
export function Footer() {
  const { showToast } = useToast();
  const [email, setEmail] = React.useState("");
  const [emailError, setEmailError] = React.useState<string | undefined>();
  const [openSection, setOpenSection] = React.useState<string | null>("shop");

  const handleSubscribe = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = emailSchema.safeParse(email);
    if (!parsed.success) {
      setEmailError(shellConfig.footer.newsletterError);
      return;
    }
    setEmailError(undefined);
    setEmail("");
    showToast(shellConfig.footer.newsletterSuccess, "success");
  };

  return (
    <footer className="border-t border-gray-200 bg-gray-50 text-black">
      <div className="container py-12">
        {/* Top Grid: Newsletter + Link Groups */}
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Newsletter */}
          <div className="lg:col-span-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">
              {shellConfig.footer.newsletterEyebrow}
            </p>
            <h2 className="mt-1 text-xl font-bold uppercase tracking-tight text-black">
              {shellConfig.footer.newsletterTitle}
            </h2>
            <p className="mt-2 text-sm text-gray-600">
              {shellConfig.footer.newsletterSubtitle}
            </p>

            <form
              onSubmit={handleSubscribe}
              noValidate
              className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-start"
            >
              <div className="flex-1">
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (emailError) {
                      setEmailError(undefined);
                    }
                  }}
                  placeholder={shellConfig.footer.newsletterPlaceholder}
                  aria-label={shellConfig.footer.newsletterPlaceholder}
                  error={emailError}
                />
              </div>
              <Button type="submit" variant="primary" className="shrink-0">
                {shellConfig.footer.newsletterSubmit}
              </Button>
            </form>
          </div>

          {/* Mobile Accordion Link Groups */}
          <div className="divide-y divide-gray-200 border-y border-gray-200 md:hidden">
            {footerSections.map((section) => {
              const isOpen = openSection === section.id;
              return (
                <div key={section.id}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() =>
                      setOpenSection(isOpen ? null : section.id)
                    }
                    className="flex min-h-12 w-full items-center justify-between py-3 text-left text-xs font-bold uppercase tracking-wider text-black cursor-pointer"
                  >
                    <span>{section.title}</span>
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 transition-transform duration-200",
                        isOpen && "rotate-180"
                      )}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <ul className="flex flex-col gap-2 pb-4">
                      {section.links.map((link) => (
                        <li key={link.label}>
                          <Link
                            href={link.href}
                            className="inline-flex py-1 text-sm text-gray-600 hover:text-black"
                          >
                            {link.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>

          {/* Desktop / Tablet 4-Column Link Grid */}
          <div className="hidden md:grid md:grid-cols-4 md:gap-6 lg:col-span-8">
            {footerSections.map((section) => (
              <div key={section.id}>
                <h3 className="text-xs font-bold uppercase tracking-wider text-black">
                  {section.title}
                </h3>
                <ul className="mt-3 flex flex-col gap-2">
                  {section.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="text-sm text-gray-600 hover:text-black hover:underline underline-offset-4"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Bar: Social, Payment Badges, Copyright */}
        <div className="mt-10 flex flex-col gap-6 border-t border-gray-200 pt-8 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-4">
            <span className="text-sm font-bold uppercase tracking-[0.24em] text-black">
              {siteConfig.brandName}
            </span>
            <div className="flex items-center gap-2">
              {shellConfig.footer.socialLinks.map((social) => {
                const Icon = socialIcons[social.id];
                return (
                  <a
                    key={social.id}
                    href={social.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={social.label}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] border border-gray-300 bg-white text-black hover:border-black"
                  >
                    {Icon && <Icon className="h-4 w-4" aria-hidden="true" />}
                  </a>
                );
              })}
            </div>
          </div>

          {/* Payment Row */}
          <div className="flex flex-wrap items-center gap-2">
            {shellConfig.footer.paymentMethods.map((method) => (
              <span
                key={method}
                className="inline-flex items-center rounded-[2px] border border-gray-300 bg-white px-2.5 py-1 text-[11px] font-semibold tracking-wider text-gray-800"
              >
                {method}
              </span>
            ))}
          </div>

          <p className="text-xs text-gray-600">
            {shellConfig.footer.copyright}
          </p>
        </div>
      </div>

      <FooterWordmark />
    </footer>
  );
}
