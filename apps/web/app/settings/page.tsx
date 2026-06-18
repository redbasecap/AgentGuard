import { AppShell } from "../../components/app-shell";
import { organization } from "../../lib/demo-data";

export default function SettingsPage() {
  return (
    <AppShell title="Settings" eyebrow="Organization">
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-lg border border-line bg-panel/80 p-5">
          <h2 className="font-semibold text-white">Organization</h2>
          <dl className="mt-5 grid gap-4 text-sm">
            <div>
              <dt className="text-slate-500">Name</dt>
              <dd className="mt-1 text-slate-200">{organization.name}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Slug</dt>
              <dd className="mt-1 font-mono text-slate-200">{organization.slug}</dd>
            </div>
          </dl>
        </section>
        <section className="rounded-lg border border-line bg-panel/80 p-5">
          <h2 className="font-semibold text-white">Auth Mode</h2>
          <p className="mt-5 text-sm leading-6 text-slate-400">The MVP ships with a mock login flow and JWT configuration hooks. Production SSO/SAML is intentionally out of scope.</p>
        </section>
      </div>
    </AppShell>
  );
}
