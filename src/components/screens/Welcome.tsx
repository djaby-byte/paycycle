interface WelcomeProps{
    getStarted: () => void;
    sampleDemo: () => void;
}
export default function Welcome({
    getStarted, sampleDemo}: WelcomeProps){
        return (
            <section className="Welcome">
                <h1>Welcome to PayCycle</h1>

                <h2>How will my money last until my next payday?</h2>


                <p>
                    Enter what's coming in and what's going out. We'll map the next 
                    28 days so you can spot a tight day before it happens and still make room for savings.
                </p>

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
            </section>
        );
    }

