import { ChevronDown, Info } from "lucide-react";
import { getRulesFor } from "~/lib/rules";
import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from "./ui/collapsible";

interface ContextualRulesInfoProps {
	categoryName?: string;
	apparatus?: string;
}

export function ContextualRulesInfo({
	categoryName,
	apparatus,
}: ContextualRulesInfoProps) {
	if (!categoryName || !apparatus) return null;

	const rules = getRulesFor(categoryName, apparatus);

	if (rules.length === 0) return null;

	return (
		<Collapsible className="w-full bg-blue-50 dark:bg-blue-950/30 text-blue-900 dark:text-blue-200 border border-blue-200 dark:border-blue-900 rounded-xl overflow-hidden mb-6">
			<CollapsibleTrigger className="flex w-full items-center justify-between p-4 font-medium hover:bg-blue-100/50 dark:hover:bg-blue-900/50 transition-colors">
				<div className="flex items-center gap-2">
					<Info className="h-5 w-5" />
					<span>
						Infos & Exigences : {categoryName} - {apparatus}
					</span>
				</div>
				<ChevronDown className="h-5 w-5 transition-transform duration-200 [&[data-state=open]]:rotate-180" />
			</CollapsibleTrigger>
			<CollapsibleContent>
				<div className="p-4 pt-0 text-sm space-y-4">
					{rules.map((rule) => (
						<div key={rule.requirements[0]} className="space-y-2">
							<ul className="list-disc list-inside space-y-1 ml-4">
								{rule.requirements.map((req) => (
									<li key={req}>{req}</li>
								))}
							</ul>
							{rule.pdfLink && (
								<a
									href={rule.pdfLink}
									target="_blank"
									rel="noreferrer"
									className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 hover:underline mt-2"
								>
									Voir le PDF associé
								</a>
							)}
						</div>
					))}
				</div>
			</CollapsibleContent>
		</Collapsible>
	);
}
