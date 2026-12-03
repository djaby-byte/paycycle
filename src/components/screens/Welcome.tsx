interface WelcomeProps {
    getStarted: () => void;
    sampleDemo: () => void;
    onAbout: () => void;
}

export default function Welcome({
    getStarted,
    sampleDemo,
    onAbout
}: WelcomeProps) {
    return (
        <section className="welcome">
            <div className="welcome_container">
                <header className="welcome_header">
                    <span className="welcome_brand">PayCycle</span>

                    <button
                        type="button"
                        className="welcome_secondary"
                        onClick={onAbout}
                    >
                        About PayCycle
                    </button>
                </header>

                <div className="welcome_hero">
                    <div className="welcome_intro">
                        <p className="welcome_top">
                            A LITTLE CLARITY BETWEEN PAYDAYS
                        </p>

                        <h1>
                            How will my money last until my next payday?
                        </h1>

                        <p className="welcome_description">
                            Enter what’s coming in and what’s going out.
                            We’ll map the next month so you can spot a
                            tight day before it happens and still make
                            room for savings.
                        </p>

                        <div className="welcome_actions">
                            <button
                                type="button"
                                className="welcome_primary"
                                onClick={getStarted}
                            >
                                Start my plan
                            </button>

                            <button
                                type="button"
                                className="welcome_secondary"
                                onClick={sampleDemo}
                            >
                                Explore a sample plan
                            </button>
                        </div>
                    </div>

                    <aside
                        className="welcome_example"
                        aria-labelledby="welcome-example-title"
                    >
                        <p className="welcome_top">A SIMPLE EXAMPLE</p>

                        <h2 id="welcome-example-title">
                            Why daily matters
                        </h2>

                        <dl className="welcome_timeline">
                            <div className="welcome_balance-row">
                                <dt>
                                    Today
                                    <span>Available to spend</span>
                                </dt>
                                <dd>$180</dd>
                            </div>

                            <div className="welcome_balance-row welcome_balance-row--short">
                                <dt>
                                    Tuesday
                                    <span>$200 bill due</span>
                                </dt>
                                <dd>
                                    −$20
                                    <span>$20 short</span>
                                </dd>
                            </div>

                            <div className="welcome_balance-row">
                                <dt>
                                    Friday
                                    <span>$400 paycheck arrives</span>
                                </dt>
                                <dd>$380</dd>
                            </div>
                        </dl>

                        <p className="welcome_example-note">
                            You earn more than you spend this week,
                            but the bill arrives first. See the gap
                            before it catches you off guard.
                        </p>

                        <small>
                            No bank login. Your entries stay in this browser only.
                        </small>
                    </aside>
                </div>

                <section
                    className="welcome_features"
                    aria-labelledby="welcome-features-title"
                >
                    <div className="welcome_section-heading">
                        <p className="welcome_top">YOUR MONEY, IN ONE PLACE</p>
                        <h2 id="welcome-features-title">
                            Plan around your life.
                        </h2>
                    </div>

                    <div className="welcome_feature-grid">
                        <article className="welcome_feature">
                            <span className="welcome_feature-number" aria-hidden="true">
                                01
                            </span>

                            <h3>Track income</h3>

                            <p>
                                Add take-home pay from your job, gig,
                                or side hustle—even when your hours
                                change from week to week.
                            </p>
                        </article>

                        <article className="welcome_feature">
                            <span className="welcome_feature-number" aria-hidden="true">
                                02
                            </span>

                            <h3>Plan bills</h3>

                            <p>
                                See when expenses fall between paydays
                                so you can prepare for the days when
                                money might be tight.
                            </p>
                        </article>

                        <article className="welcome_feature">
                            <span className="welcome_feature-number" aria-hidden="true">
                                03
                            </span>

                            <h3>Build a cushion</h3>

                            <p>
                                Set a savings goal and consider how
                                putting money aside fits into your
                                everyday spending plan.
                            </p>
                        </article>
                    </div>
                </section>

                <section className="welcome_finish">
                    <p className="welcome_top">READY WHEN YOU ARE</p>

                    <h2>
                        Make your next payday feel more predictable.
                    </h2>

                    <p>
                        Start with your available balance, then build
                        your plan one step at a time.
                    </p>

                    <button
                        type="button"
                        className="welcome_primary"
                        onClick={getStarted}
                    >
                        Start my plan
                    </button>
                </section>
            </div>
        </section>
    );
}
