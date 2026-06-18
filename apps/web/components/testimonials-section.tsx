const testimonials = [
  {
    quote: "AgentGuard gave us a clean approval path for AI-generated pull requests without slowing developers down.",
    name: "Maya Keller",
    title: "VP Engineering, Northstar Systems"
  },
  {
    quote: "The audit trail made our security review concrete. Every agent action had a decision, payload and owner.",
    name: "Jonas Frei",
    title: "Head of Security, HelioBank"
  },
  {
    quote: "We connected our local CRM runner first, then expanded to Jira and Slack once the policies were stable.",
    name: "Aline Moret",
    title: "Operations Lead, VantaWorks"
  }
];

export function TestimonialsSection() {
  return (
    <section className="border-b border-line px-5 py-20">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm uppercase text-approve">Social proof</p>
            <h2 className="mt-3 max-w-3xl text-3xl font-semibold">Built for teams that need agent speed with operational evidence.</h2>
          </div>
          <div className="grid grid-cols-3 gap-6 text-right text-sm text-slate-400">
            <div>
              <p className="text-2xl font-semibold text-white">92%</p>
              <p>actions auto-resolved</p>
            </div>
            <div>
              <p className="text-2xl font-semibold text-white">4.8s</p>
              <p>median review time</p>
            </div>
            <div>
              <p className="text-2xl font-semibold text-white">0</p>
              <p>direct agent tokens</p>
            </div>
          </div>
        </div>

        <div className="mt-10 grid gap-4 lg:grid-cols-3">
          {testimonials.map((testimonial) => (
            <article key={testimonial.name} className="rounded-lg border border-line bg-panel/80 p-6">
              <p className="leading-7 text-slate-300">"{testimonial.quote}"</p>
              <div className="mt-6 border-t border-line pt-4">
                <p className="font-semibold text-white">{testimonial.name}</p>
                <p className="mt-1 text-sm text-slate-400">{testimonial.title}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
