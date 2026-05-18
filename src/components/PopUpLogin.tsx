import { signIn } from "next-auth/react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "./ui/button";
import { DialogClose, DialogDescription } from "./ui/dialog";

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
						<br />
						<br />
						Si vous n'êtes pas admin vous ne recevrez pas d'email !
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
									toast.error(
										"Erreur lors de la connexion. Veuillez réessayer.",
									);
								} else {
									setEmailSent(true);
								}
							}}
							className="w-full bg-primary text-primary-foreground hover:bg-primary/80 transition-colors"
						>
							Se connecter
						</Button>
					</div>
				</>
			) : (
				<div className="text-center py-4">
					<p className="text-lg font-medium text-foreground dark:text-foreground mb-2">
						Veuillez vérifier votre boîte de réception !
					</p>
					<p className="text-sm text-muted-foreground">
						Un lien de connexion magique a été envoyé à{" "}
						<span className="font-semibold text-primary">{adminEmail}</span>.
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
