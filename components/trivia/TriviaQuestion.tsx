import type { TriviaQuestionView } from "@/lib/redux/features/trivia/triviaApiSlice";

export const LABELS = ["A", "B", "C", "D"] as const;

export function TriviaQuestion({ question, name, selected, onSelect }: {
    question: TriviaQuestionView;
    name: string;
    selected: number | null;
    onSelect: (index: number) => void;
}) {
    return (
        <fieldset className="min-w-0 [overflow-wrap:anywhere]">
            <legend className="mb-5 text-2xl font-extrabold leading-tight tracking-[-.045em] sm:text-3xl">
                {question.stem}
            </legend>
            <div className="grid gap-3">
                {question.options.map((option, index) => (
                    <label
                        key={`${question.index}-${index}`}
                        className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-2xl border p-2 pr-4 text-sm font-medium transition-colors focus-within:ring-2 focus-within:ring-[#087462] sm:text-base ${
                            selected === index ? "border-[#087462] bg-[#baf4e8]" : "border-[#dfe5ec] bg-white hover:bg-[#eff8f6]"
                        }`}
                    >
                        <input className="sr-only" type="radio" name={name} value={index}
                            checked={selected === index} onChange={() => onSelect(index)} />
                        <span className={`grid size-10 shrink-0 place-items-center rounded-full font-bold ${
                            selected === index ? "bg-[#101d30] text-white" : "bg-[#f1ecff]"
                        }`}>{LABELS[index]}</span>
                        {option}
                    </label>
                ))}
            </div>
        </fieldset>
    );
}
