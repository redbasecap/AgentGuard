const faqs = [
  [
    "Does AgentGuard replace our existing agents?",
    "No. AgentGuard sits between agents and business systems, so teams can keep their preferred coding, CRM and operations agents while adding policy checks, approvals and audit logs."
  ],
  [
    "Can we start with one connector?",
    "Yes. Most teams start with GitHub or Slack, then add Jira, CRM and local runners once approval paths are clear."
  ],
  [
    "How does on-prem deployment work?",
    "Restricted systems connect through an outbound local runner. Enterprise and On-Prem plans add deployment guidance, retention controls and security review support."
  ],
  [
    "What happens when an action is risky?",
    "Policies can block it outright, require approval, redact sensitive payload fields or let it proceed with an immutable audit trail."
  ]
];

export function FAQSection() {
  return (
    <section id="faq" className="border-b border-line bg-[#071018] px-5 py-20">
      <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.75fr_1.25fr]">
        <div>
          <p className="text-sm uppercase text-signal">FAQ</p>
          <h2 className="mt-3 text-3xl font-semibold">Practical answers for governed agent rollout.</h2>
        </div>
        <div className="grid gap-4">
          {faqs.map(([question, answer]) => (
            <article key={question} className="rounded-lg border border-line bg-panel/80 p-5">
              <h3 className="font-semibold">{question}</h3>
              <p className="mt-3 text-sm leading-6 text-slate-400">{answer}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
