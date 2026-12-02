interface InitialSetupProps {
    onBack: () => void;
}

export default function InitialSetup({ onBack }: InitialSetupProps) {
    return (
        <section className="initial-setup">
            <button type="button" onClick={onBack}>
                Back
            </button>

            <h1>Let’s map your next 28 days</h1>

            <p>
                Start with how much money you have available to spend.
                Leave out savings you don’t want to touch.
            </p>

            <label htmlFor="starting-balance">
                Starting Balance
            </label>

            <input
                id="starting-balance"
                name="startingBalance"
                type="number"
                min="0"
                step="0.01"
                placeholder="200.00"
            />
        </section>
    );
}
