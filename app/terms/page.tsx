import PolicyDocument from "@/components/landing/PolicyDocument";

const sections = [
  {
      id: "acceptance",
      title: "1. Acceptance of Terms",
      content: "By accessing or using the oneVoneStudios platform, you agree to be bound by these Terms of Service and all applicable laws and regulations. oneVoneStudios provides a professional, skill-based competitive infrastructure for 1v1 football gaming. If you do not agree with any of these terms, you are prohibited from using or accessing this site."
  },
  {
      id: "eligibility",
      title: "2. Eligibility & Registration",
      content: "You must be at least 18 years of age to participate in paid entry tournaments or to withdraw winnings. Users in certain jurisdictions where skill-based gaming for prizes is restricted are prohibited from participating in cash-prize events. You agree to provide accurate, current, and complete information during the registration process and to update such information to keep it accurate."
  },
  {
      id: "skill-gaming",
      title: "3. Skill-Based Gaming",
      content: "oneVoneStudios is a platform for games of skill. Outcomes are determined by the physical and mental ability of the participants. oneVoneStudios does not offer games of chance, gambling, or sports betting. We strictly adhere to all local and international regulations regarding skill-based competition."
  },
  {
      id: "fair-play",
      title: "4. Fair Play & Anti-Cheat",
      content: "Integrity is our core value. Any form of cheating, including but not limited to: using third-party software, match-fixing, smurfing (using multiple accounts), or exploiting game bugs, will result in immediate disqualification and a permanent ban. oneVoneStudios reserves the right to review match VODs and controller overlays to ensure compliance."
  },
  {
      id: "financials",
      title: "5. Payments, Winnings & KYC",
      content: "Winnings are credited to your oneVoneStudios virtual wallet. Before your first withdrawal, you must complete our Know Your Customer (KYC) verification process to comply with anti-money laundering regulations. You are responsible for any taxes applicable to your winnings in your local jurisdiction."
  },
  {
      id: "conduct",
      title: "6. User Conduct",
      content: "oneVoneStudios maintains a professional environment. Harassment, hate speech, or abusive behavior toward other players or staff will not be tolerated. Users must respect the tournament organizers' decisions, which are final and binding in all matters related to the competition."
  },
  {
      id: "liability",
      title: "7. Limitation of Liability",
      content: "oneVoneStudios is provided on an 'as is' and 'as available' basis. We do not guarantee that the service will be uninterrupted or error-free. oneVoneStudios is not liable for any loss of winnings or data resulting from technical failures, server downtime, or internet connectivity issues on the user's end."
  }
];

export default function TermsPage() {
  return (
    <PolicyDocument
      page="terms"
      sections={sections}
      updated="January 18, 2024"
      introduction={"Welcome to oneVoneStudios. These terms govern your use of our platform and services. Please read them carefully as they contain important information regarding your legal rights and obligations."}
      notice={"By clicking \"Sign Up\" or \"Join Tournament\", you acknowledge that you have read, understood, and agreed to be bound by these Terms of Service in their entirety."}
    />
  );
}
