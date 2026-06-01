import type { Metadata } from "next";
import AuditLogsClient from "./AuditLogsClient";

export const metadata: Metadata = {
	title: "Logs d'Audit",
	description: "Traçabilité des actions sur Podium",
};

export default function AuditLogsPage() {
	return <AuditLogsClient />;
}
