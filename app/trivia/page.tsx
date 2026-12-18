import LandingNav from "@/components/landing/LandingNav";
import story from "@/components/landing/story.module.css";
import Footer from "@/components/Footer";
import { OpenQuiz } from "@/components/trivia/OpenQuiz";

export default function TriviaOpenPage() {
    return (
        <div className="overflow-x-clip selection:bg-primary selection:text-foreground">
            <LandingNav />
            <main className={story.story}>
                <OpenQuiz />
            </main>
            <Footer />
        </div>
    );
}
