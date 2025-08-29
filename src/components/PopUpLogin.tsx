// ... existing imports ...
import { useState } from "react";
import { Button } from "./ui/button";
import { DialogClose, DialogDescription } from "./ui/dialog"; // Import DialogDescription
import { signIn } from "next-auth/react";

interface PopupLoginProps {
	onClose: () => void;
}

export function PopupLogin({ onClose }: PopupLoginProps) {
	const [adminEmail, setAdminEmail] = useState("");
	const [emailSent, setEmailSent] = useState(false);

	return (
		<>
			{/* DialogDescription is now here, conditional based on emailSent state */}
			{!emailSent ? (
				<>
					<DialogDescription className="text-sm text-muted-foreground">
						Entrez votre adresse email pour recevoir un lien de connexion
						magique.
					</DialogDescription>
					<div className="grid gap-4 py-4">
						<input
							type="email"
							placeholder="Email"
							value={adminEmail}
							onChange={(e) => setAdminEmail(e.target.value)}
							className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
						/>
						<Button
							onClick={async () => {
								const result = await signIn("email-admin", {
									email: adminEmail,
									redirect: false,
								});
								if (result?.error) {
									console.error("Sign in error:", result.error);
									// Display an error message to the user
								} else {
									setEmailSent(true);
								}
							}}
							className="w-full bg-purple-600 text-white hover:bg-purple-700 transition-colors"
						>
							Se connecter
						</Button>
					</div>
				</>
			) : (
				<div className="text-center py-4">
					<p className="text-lg font-medium text-gray-800 mb-2">
						Veuillez vérifier votre boîte de réception !
					</p>
					<p className="text-sm text-gray-600">
						Un lien de connexion magique a été envoyé à{" "}
						<span className="font-semibold text-purple-700">{adminEmail}</span>.
						Cliquez dessus pour vous connecter.
					</p>
					<DialogClose asChild>
						<Button className="mt-4" variant="outline" onClick={onClose}>
							Fermer
						</Button>
					</DialogClose>
				</div>
			)}
		</>
	);
}
