interface AboutProps {
    onBack: () => void;
}

export default function About({ onBack }: AboutProps) {
    return (
        <article className="about">
            <header className="about__header">
                <button type="button" onClick={onBack}>
                    Back
                </button>

                <p className="about_top">ABOUT PAYCYCLE</p>

                <h1>Make your next payday feel more predictable.</h1>

                <p>
                    PayCycle brings together your income, upcoming
                    expenses, and savings goals to help answer one
                    question:
                </p>

                <p className="about__highlight">
                    How will my money last until my next payday?
                </p>
            </header>

            <section className="about__section">
                <h2>The problem</h2>

                <p>
                    Income and expenses rarely arrive at convenient
                    times. You can earn enough over a month and still
                    have a bill due before your next paycheck.
                </p>

                <p>
                    Changing work hours or juggling several jobs can
                    make it harder to know what you can spend and what
                    to set aside for emergencies.
                </p>

                <aside className="about__callout">
                    <h3>Our goal</h3>

                    <p>
                        Help individuals and families plan around
                        upcoming paydays and expenses, identify
                        potential shortfalls, and work toward
                        emergency savings.
                    </p>
                </aside>
            </section>

            <section className="about__section">
                <h2>A week that looks fine on paper</h2>

                <p>
                    This fictional example shows why the dates matter
                    just as much as the totals.
                </p>

                <dl className="about__timeline">
                    <div className="about__timeline-item">
                        <dt>Today — money available</dt>
                        <dd>$180</dd>
                    </div>

                    <div className="about__timeline-item about__timeline-item--short">
                        <dt>Tuesday — $200 bill due</dt>
                        <dd>−$20 balance ($20 short)</dd>
                    </div>

                    <div className="about__timeline-item">
                        <dt>Friday — $400 paycheck arrives</dt>
                        <dd>$380 balance</dd>
                    </div>
                </dl>

                <p>
                    The week’s income is more than its expenses,
                    but Tuesday still comes up $20 short. A weekly
                    total alone can miss that gap.
                </p>
            </section>

            <section className="about__section">
                <h2>Who it’s for</h2>

                <p>
                    People planning personal or household expenses
                    around paychecks that don’t follow a neat schedule.
                </p>

                <ul className="about__list">
                    <li>Hourly workers with changing schedules</li>
                    <li>People working more than one job</li>
                    <li>Gig and delivery workers</li>
                    <li>Students supporting themselves</li>
                    <li>Households with little room for surprises</li>
                </ul>
            </section>

            <section className="about__section">
                <h2>Every chart answers a question</h2>

                <div className="about__cards">
                    <section className="about__card">
                        <p className="about_top">
                            WEEKLY INCOME VS. EXPENSES
                        </p>

                        <h3>Which weeks look tight?</h3>

                        <p>
                            Compare incoming money with upcoming
                            expenses and planned savings to understand
                            how each week fits into your month.
                        </p>
                    </section>

                    <section className="about__card">
                        <p className="about_top">
                            PAYDAY AND BILL CALENDAR
                        </p>

                        <h3>Which days could be a problem?</h3>

                        <p>
                            See when paychecks and bills are scheduled
                            and how they affect your projected balance.
                            Written labels such as “Low” and “Short”
                            help explain the amounts.
                        </p>
                    </section>

                    <section className="about__card">
                        <p className="about_top">
                            DAILY SPENDING BUDGET
                        </p>

                        <h3>How much can I spend each day?</h3>

                        <p>
                            Plan everyday spending around upcoming
                            bills, savings contributions, and the
                            minimum balance you want to keep.
                        </p>
                    </section>

                    <section className="about__card">
                        <p className="about_top">
                            EMERGENCY SAVINGS
                        </p>

                        <h3>How would saving affect my plan?</h3>

                        <p>
                            Set a goal, record what you’ve already
                            saved, and explore how planned contributions
                            affect your available spending money.
                        </p>
                    </section>
                </div>
            </section>

            <section className="about__section">
                <h2>The math, in plain words</h2>

                <p className="about__callout">
                    Projected balance = yesterday’s balance
                    + today’s income
                    − today’s expenses
                    − planned savings contributions
                    − daily spending budget.
                </p>

                <p>
                    Money already saved for emergencies is separate
                    from your spending balance. A planned contribution
                    is part of the forecast, not an actual transfer.
                </p>
            </section>

            <section className="about__section">
                <h2>How we designed it</h2>

                <ul className="about__list">
                    <li>
                        Plain labels such as “Money coming in” and
                        “Upcoming expenses.”
                    </li>
                    <li>
                        Amounts and written labels alongside colors.
                    </li>
                    <li>
                        Short forms and easy-to-find buttons.
                    </li>
                    <li>
                        A layout designed for phones and larger screens.
                    </li>
                </ul>
            </section>

            <section className="about__section about__card">
                <h2>What’s next</h2>

                <p>
                    Possible future additions include bank connections,
                    accounts that sync across devices, transfers, and
                    automatic bill payments.
                </p>

                <p>
                    These are future ideas, not features provided by
                    this page.
                </p>
            </section>
        </article>
    );
}
