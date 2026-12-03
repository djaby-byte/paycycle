import type { ReactNode } from "react";
import FinancialPlanProvider from "../components/FinancialPlanProvider";
import "./globals.css";

export default function RootLayout({
    children
}: {
    children: ReactNode;
}) {
    return (
        <html lang="en">
            <body>
                <FinancialPlanProvider>
                    {children}
                </FinancialPlanProvider>
            </body>
        </html>
    );
}
