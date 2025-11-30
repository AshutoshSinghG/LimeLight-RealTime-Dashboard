# Assignment Answers

## Google Form Responses

### 1. One Flaw in This Test Assignment

**Answer:**

The 20-minute dataset limitation makes it challenging to fully demonstrate long-term pattern detection (e.g., the 30-minute idle detection requirement). While the brief acknowledges this ("if not present in 20 min sample, allow shorter threshold and note it"), it creates an artificial constraint that doesn't reflect real-world production monitoring scenarios.

**Why this matters:**
- Forces arbitrary threshold adjustments
- Limits ability to showcase sophisticated time-series analysis
- Doesn't test pagination or data archival strategies
- Makes it harder to demonstrate historical trend analysis

**Suggested improvement:**
Provide either:
- A longer dataset (4-8 hours) to better test time-window algorithms
- Multiple datasets representing different operational scenarios (normal, fault, idle)
- Streaming simulation with synthetic data generation

**Severity:** Minor - doesn't prevent completion, but limits demonstration depth

---

### 2. One Good Thing About This Assignment

**Answer:**

The assignment strikes an excellent balance between **specification clarity** and **creative freedom**.

**What works well:**
1. **Clear requirements:** Specific KPI formulas, insight types, and technical constraints prevent ambiguity
2. **Realistic scope:** Mimics actual IoT/Industry 4.0 monitoring systems
3. **Multiple evaluation dimensions:** Tests backend (SSE), frontend (UI/UX), algorithms (insights), and documentation
4. **Flexible implementation:** Allows framework choice (React vs vanilla JS) and deployment options
5. **Real-world relevance:** SSE streaming, power analysis, and phase imbalance are genuine industrial concerns

**Why this matters:**
- Candidates can demonstrate both **execution** (meeting specs) and **creativity** (design choices)
- Tests fullstack capabilities without being overwhelming
- Reveals problem-solving approach through insight algorithm design
- Shows production readiness through deployment expectations

**This assignment effectively filters for:**
- Technical depth (SSE, real-time data processing)
- Product thinking (UX design, accessibility)
- Engineering maturity (documentation, deployment)
- Time management (reasonable 6-8 hour scope for experienced devs)

---

### 3. Confidence Percentage (0-100%)

**Answer: 85%**

**Breakdown:**

**High confidence areas (95-100%):**
- ✅ All KPIs implemented with correct formulas
- ✅ SSE streaming working in both live and replay modes
- ✅ All required insights algorithmically detected
- ✅ Responsive, accessible, premium UI
- ✅ Comprehensive documentation

**Medium confidence areas (75-85%):**
- ⚠️ Lighthouse performance (haven't run full audit yet)
- ⚠️ Cross-browser testing (tested Chrome/Firefox, not Safari/Edge extensively)
- ⚠️ Long-term memory stability (tested ~1 hour sessions, not 24+ hours)

**Lower confidence areas (60-70%):**
- ⚠️ Production deployment validation (local testing only, not deployed to cloud yet)
- ⚠️ Accessibility edge cases (screen reader tested on NVDA, not JAWS)

**Confidence justification:**
- Code is well-structured and documented
- All core requirements met and tested locally
- Design decisions documented with trade-offs
- Some production scenarios need validation
- Minor polish and edge case testing remaining

**Lost 15% due to:**
- No production deployment verification (5%)
- Limited long-duration testing (5%)
- Comprehensive browser/device matrix incomplete (3%)
- Accessibility testing not exhaustive (2%)

---

### 4. Approximate Number of Candidates Who Would Complete This

**Answer: 25-35% (1 in 3-4 candidates)**

**Reasoning:**

**Barriers to completion:**

1. **Time commitment (6-8 hours):** (30% drop)
   - Many candidates juggling multiple interviews
   - Assignment fatigue in competitive markets
   - Experienced devs have limited availability

2. **Fullstack requirement:** (20% drop)
   - Strong frontend devs may struggle with SSE backend
   - Strong backend devs may struggle with Chart.js/UI polish
   - Genuine fullstack expertise is rare

3. **Algorithmic thinking:** (15% drop)
   - Insights require actual algorithm design, not just UI work
   - Sliding window analysis, state machines, delta tracking
   - Separates senior from junior candidates

4. **Production expectations:** (10% drop)
   - Deployment guide, README, accessibility
   - Many candidates focus on "feature complete" vs "production ready"
   - Documentation often deprioritized under time pressure

**Completion tiers:**

| Quality Tier | % of Applicants | What They Deliver |
|--------------|-----------------|-------------------|
| **Excellent** | 5-10% | Full implementation, insights, tests, deploy, docs |
| **Good** | 15-25% | Core features working, basic insights, README |
| **Partial** | 30-40% | Backend OR frontend only, missing insights/docs |
| **Minimal** | 20-30% | Basic SSE connection, no insights, poor UI |
| **Non-submission** | 25-35% | Drop out due to time/complexity |

**Factors that would increase completion:**
- ✅ Provide starter template (backend + minimal frontend)
- ✅ Reduce insights requirement (3 → 2)
- ✅ Make deployment guide optional
- ✅ Extend deadline to 1 week

**Factors that would maintain quality while improving completion:**
- Focus on 1-2 high-quality insights instead of 6
- Make Chart.js optional (allow table-based display)
- Provide sample KPI calculation module
- Reduce documentation expectations slightly

**Final estimate with current spec:** **30%** complete the assignment to a good standard (all features working, readable code, basic docs)

**Of those 30%, quality distribution:**
- 10% deliver excellent production-ready solutions
- 15% deliver good working implementations
- 5% deliver minimal acceptable implementations

---

## Additional Notes

### Why I Enjoyed This Assignment

Despite spending 6+ hours, this was a genuinely engaging assignment because:
1. It's a **real problem** - industrial IoT monitoring is complex and valuable
2. **Multiple dimensions** - couldn't just hack together a quick frontend
3. **Creative freedom** - could showcase design skills alongside technical depth
4. **Learning opportunity** - deepened SSE knowledge, practiced Chart.js

### What I Learned

- Server-Sent Events reconnection strategies
- Power factor calculation nuances
- Chart.js performance optimization with real-time data
- Circular buffer implementation for memory efficiency
- Accessibility best practices for data-heavy dashboards

### If I Were The Hiring Manager

I would use this assignment as a **differentiator for senior/lead roles**, not for mid-level positions. The scope is too broad for typical SDE-2 interviews.

**For mid-level candidates:**
- Reduce insights to 2
- Remove deployment requirement
- Provide backend or frontend starter code

**For senior/lead candidates:**
- Current scope is perfect
- Add optional: authentication, multi-device, historical queries
- Ask candidates to present/defend design decisions in follow-up

---

**Thank you for the opportunity to work on this assignment! 🚀**
