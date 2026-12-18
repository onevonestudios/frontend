import PolicyDocument from "@/components/landing/PolicyDocument";

const sections = [
  {
      id: "general",
      title: "1. General Information",
      content: "oneVoneStudios (operated by oneVone Studios) is dedicated to protecting your privacy. This Privacy Policy explains how we collect, use, and protect your personal information when you use our platform for professional 1v1 gaming competitions. We act as the data controller for the processing of your personal data."
  },
  {
      id: "collection",
      title: "2. Data We Collect",
      content: "We collect information necessary to provide our services, including: identity data (name, birthdate, country), contact data (email), financial data (payment details for tournament entries and winnings), and technical data (IP address, device type). We also link your game-specific identities (e.g., EA ID, Riot ID) to track match results and fair play."
  },
  {
      id: "usage",
      title: "3. How We Use Your Data",
      content: "Your data is used to: administrate your account, verify your identity for prize eligibility, manage tournament brackets, prevent fraud/cheating, and provide customer support. We process this data based on contractual necessity, legal obligations, and our legitimate interest in maintaining a secure and fair competitive environment."
  },
  {
      id: "sharing",
      title: "4. Disclosure of Data",
      content: "We may share your information with trusted third parties, including: tournament organizers and sponsors, payment processors (to facilitate withdrawals), and service providers who assist with our operations. We never sell your personal data to third parties for marketing purposes."
  },
  {
      id: "international",
      title: "5. International Transfers",
      content: "oneVoneStudios operates globally. Your data may be transferred to and processed in countries outside of your home jurisdiction. For users in the EU or UK, we ensure such transfers are protected by Standard Contractual Clauses or other approved legal mechanisms."
  },
  {
      id: "retention",
      title: "6. Data Retention",
      content: "We retain your personal data for as long as your account is active or as needed to provide our services. We may keep certain information for longer periods if required by law (e.g., tax records) or to resolve disputes. Inactive accounts may be scheduled for deletion after 24 months of total inactivity."
  },
  {
      id: "rights",
      title: "7. Your Legal Rights",
      content: "You have the right to: access the personal data we hold about you, request corrections to inaccurate data, request the erasure of your data, object to specific processing activities, and request the transfer of your data to another service. You can exercise these rights through your account settings or by contacting our legal team."
  },
  {
      id: "cookies",
      title: "8. Cookies & Tracking",
      content: "We use cookies and similar technologies to enhance your experience, remember your preferences, and analyze platform traffic. You can manage your cookie preferences through your browser settings, though some platform features may be limited if cookies are disabled."
  },
  {
      id: "children",
      title: "9. Children's Privacy",
      content: "oneVoneStudios is not intended for children under the age of 13 (or 16 in certain jurisdictions). We do not knowingly collect data from children. If we become aware that a child has provided us with personal information, we will take immediate steps to delete such data and close the associated account."
  },
  {
      id: "contact",
      title: "10. Contact Us",
      content: "If you have questions about this Privacy Policy or our data practices, please contact us at legal@onevonestudios.com. You also have the right to lodge a complaint with your local data protection authority if you have concerns about how we process your personal data."
  }
];

export default function PrivacyPage() {
  return (
    <PolicyDocument
      page="privacy"
      sections={sections}
      updated="January 19, 2026"
      introduction={"At oneVoneStudios, we understand that your data is personal and important. This policy outlines our commitment to transparency and explains how we handle your information when you compete on our platform."}
      notice={"This Privacy Policy may be updated from time to time. Significant changes will be notified to users via email or through a prominent notice on our platform."}
    />
  );
}
