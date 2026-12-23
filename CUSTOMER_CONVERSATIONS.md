# Customer Discovery Conversations

Three discovery interviews conducted with engineering leaders managing production LLM pipelines.

---

### Interview 1: Staff AI Platform Engineer (Series B B2B SaaS)
- **Current Stack**: Claude 3.5 Sonnet for code synthesis, GPT-4o for summarization.
- **Monthly Spend**: ~$22,000/month.
- **Key Quote**: *"Every cost tool tells us to downgrade to Haiku or GPT-4o-mini. We did that once and our customer prompt failure rate tripled overnight. We will not touch a cheaper model unless someone proves the quality delta is under 2% on coding tasks."*
- **Product Change Made**: Introduced the strict **Quality Floor Tolerance formula** and displayed the **Quality Score Delta Badge** directly in the comparison table.

---

### Interview 2: VP of Engineering (FinTech Document AI)
- **Current Stack**: GPT-4o for financial document extraction and reconciliation.
- **Monthly Spend**: ~$45,000/month.
- **Key Quote**: *"80% of our volume is nighttime OCR cleanup that doesn't need to run in real time. We knew batch existed, but calculating how batch interacts with prompt caching across mixed document templates is impossible in a spreadsheet."*
- **Product Change Made**: Engineered the **Ordered Lever Execution Model** that isolates deferrable batch traffic before applying prompt caching discounts to the synchronous remainder.

---

### Interview 3: Lead AI Engineer (HealthTech Startup)
- **Current Stack**: GPT-4o-mini for routing and patient query triage.
- **Monthly Spend**: ~$1,200/month.
- **Key Quote**: *"Our spend is tiny right now. If a tool tells me to re-architect our whole backend with multiple proxies to save $15 a month, it's wasting my engineering time."*
- **Product Change Made**: Designed and implemented the **Honest Zero-State UI** for workloads <$50/mo or workloads already running optimal small models.
