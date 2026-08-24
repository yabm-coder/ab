export function Field({
  label,
  name,
  type = "text",
  defaultValue,
  required = true,
}: {
  label: string;
  name: string;
  type?: string;
  defaultValue?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium uppercase tracking-[0.1em] text-ink-soft">{label}</label>
      <input
        name={name}
        type={type}
        required={required}
        defaultValue={defaultValue}
        className="border border-line bg-paper-raised px-3 py-2 text-sm outline-none focus:border-ink"
      />
    </div>
  );
}

export function SubmitButton({ children }: { children: React.ReactNode }) {
  return (
    <button className="border border-ink bg-ink px-5 py-2 text-xs font-semibold uppercase tracking-[0.1em] text-paper hover:bg-accent hover:border-accent">
      {children}
    </button>
  );
}

export function DeleteButton() {
  return <button className="text-xs text-accent hover:underline">Delete</button>;
}
