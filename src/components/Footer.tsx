export function Footer() {
	return (
		<footer id="contact" className="bg-gray-900 text-white py-6 relative">
			<div className="mx-auto px-6 lg:px-8">
				{/* Top row: brand + tagline */}
				<div className="flex flex-col md:flex-row justify-between items-center mb-4 text-center md:text-left gap-4">
					<span className="text-xl font-semibold">Podium</span>
					<p className="text-gray-300 text-base">
						La solution de référence pour la notation en gymnastique
					</p>
				</div>

				{/* Bottom row: copyright */}
				<div className="border-t border-gray-800 pt-4 text-center text-gray-400 text-sm">
					<p>&copy; 2025 Podium.</p>
				</div>
			</div>
		</footer>
	);
}
