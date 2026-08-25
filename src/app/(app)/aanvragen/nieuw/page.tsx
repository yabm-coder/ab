import { NewInquiryForm } from "@/components/inquiries/new-inquiry-form";

export const metadata = { title: "Nieuwe aanvraag" };

export default function NewInquiryPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Nieuwe aanvraag</h1>
        <p className="mt-1 text-sm text-slate-500">
          Plak of typ de klantaanvraag. De AI herkent belangrijke informatie en stelt daarna een
          offerte-concept voor u op.
        </p>
      </div>
      <NewInquiryForm />
    </div>
  );
}
