import { Container } from "@/components/ui/container";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <div className="pb-16 md:pb-24">
      <div className="border-b border-line">
        <Container className="py-12 md:py-18">
          <p className="label mb-4">Contact</p>
          <h1 className="editorial-title text-5xl md:text-7xl">Get in touch.</h1>
        </Container>
      </div>
      <Container className="py-14 md:py-20">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="text-sm leading-7 text-muted max-w-sm">
              This is a portfolio demo store. For project inquiries, use the contact details or the form.
            </p>
            <div className="mt-10 space-y-6 text-sm">
              <div>
                <p className="label mb-2">Email</p>
                <p>hello@aurelstudio.demo</p>
              </div>
              <div>
                <p className="label mb-2">Studio</p>
                <p className="text-muted leading-7">New York, NY<br />United States</p>
              </div>
              <div>
                <p className="label mb-2">Hours</p>
                <p className="text-muted leading-7">Monday – Friday<br />9:00 AM – 6:00 PM (EST)</p>
              </div>
            </div>
          </div>
          <div className="md:col-span-7">
            <form className="space-y-5 max-w-xl" action="mailto:hello@aurelstudio.demo" method="post" encType="text/plain">
              <label className="block">
                <span className="label">Name</span>
                <input className="input-field" name="name" required />
              </label>
              <label className="block">
                <span className="label">Email</span>
                <input className="input-field" type="email" name="email" required />
              </label>
              <label className="block">
                <span className="label">Message</span>
                <textarea className="input-field min-h-[160px] py-3" name="message" required />
              </label>
              <button type="submit" className="btn-primary">Send message</button>
              <p className="text-xs text-muted">Demo form: submits via your email client.</p>
            </form>
          </div>
        </div>
      </Container>
    </div>
  );
}
