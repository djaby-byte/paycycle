"use client";

import { useRouter } from "next/navigation";
import About from "../../components/screens/About";

export default function AboutPage() {
    const router = useRouter();

    function handleBack() {
        router.push("/");
    }

    return (
        <main>
            <About onBack={handleBack} />
        </main>
    );
}