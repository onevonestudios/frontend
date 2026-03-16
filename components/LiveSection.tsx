import { ArrowRight, User } from "lucide-react";

interface StreamCardProps {
  image: string;
  name: string;
  event: string;
  viewers: string;
  featured?: boolean;
}

const StreamCard = ({ image, name, event, viewers, featured = false }: StreamCardProps) => (
  <div className="group cursor-pointer">
    <div className={`relative aspect-video rounded-2xl overflow-hidden shadow-sm glow-card ${featured ? 'border-2 border-primary/40' : 'border border-slate-100'}`}>
      <div
        className="absolute inset-0 bg-cover bg-center group-hover:scale-110 transition-transform duration-500"
        style={{
          backgroundImage: `linear-gradient(0deg, rgba(255, 255, 255, 0.9) 0%, rgba(255, 255, 255, 0) 50%), url('${image}')`,
        }}
      />
      <div className="absolute top-4 left-4 bg-red-600 text-white text-[10px] font-black px-3 py-1 rounded-full uppercase flex items-center gap-1 font-heading tracking-wide">
        <span className="block w-1.5 h-1.5 bg-white rounded-full animate-pulse" /> Live
      </div>
      {featured && (
        <div className="absolute top-4 right-4 bg-primary text-white text-[10px] font-black px-3 py-1 rounded-full uppercase font-heading tracking-wide shadow-lg shadow-primary/20">
          Featured
        </div>
      )}
      <div className="absolute bottom-5 left-5 right-5 flex justify-between items-center">
        <div className="flex flex-col">
          <p className="font-bold truncate text-xl font-heading tracking-wide">{name}</p>
          <p className="text-muted-foreground text-xs uppercase tracking-wider">{event}</p>
        </div>
        <div className="flex items-center gap-1 text-xs font-bold bg-white/80 px-2 py-1 rounded-md backdrop-blur-sm">
          <User className="w-4 h-4 text-red-500" /> {viewers}
        </div>
      </div>
    </div>
  </div>
);

const LiveSection = () => {
  const streams = [
    {
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuBNO1ULrWeCppVm-zzweHcKyKaZFLBfUyo2A60EScz5R1kmlrnzcQQM6rIgb5iIFj1EKzQn1X2V1mgxjPAmUrxQ3zvLkXfIbJnbBacAo4tbrzVhtaw3m2XiFg6N9d-Rcg8ynLJThFOhKsZ3fE1_BdarOXEJLBpw27-iHEnlbZGbbv3IiXDTp1Dn57dT99FkGl4byBWsot-pgOcJT62TZtDTzL0vepRe-TvZmz4TizzcToEmMcD7yuVZtytL3nwxqBElvdWMwjKQDx0",
      name: "Elite_FC_Pro",
      event: "Fut Champions Final",
      viewers: "1.2k",
    },
    {
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuBqCBxjiJEzSzZVwGp160aBRRjm1Im_i7DL6DoALtBBqftjIAIdvA_3BVzJKuumL0ROPReVELYtkPhlTQ7nA0M76wuJqIrn5C0kLCFZ5CKHQ1sEcRNqkoo3qvyZtv3uDfr1Re7B_W3aV1tOwA6TIMtCl8SkTKqSLdk1eTDl3NQrh6K8dYk1Kj4QR-rtEPrAdIHuIG2GyxXLTaYi3GF9YQMFkmukOVrgwJqXeMWUfNf6gMf4QEtJVrZsv8ZwHyxfwinQqaJjTiRou5w",
      name: "oneVone_Finals",
      event: "Semi-Final Bracket",
      viewers: "4.8k",
      featured: true,
    },
    {
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuBtz5G4UWxm2HaDJWzbxks52iQPh-jU_mExob9ohln5im_cubqlxnP04F2wocvhY0sgTsnroa2POtzj7ZbSlIAaOY2GFAp_sutlnYHwZ7lclKn1bBrE5dX0TAqz1VmGSv0Z6qG2k8pE4Rf3BGxvfnavqu6NaJWUjJQlMJ5-VaZYvu3rcMLQaHa-SsMDRgTIll-KCr6pB1gkNAVFQmxETOFNW019DVGyaIh6k65SsvFRwmGl004pz5k-3ZRscK6JMbIVMnn2m1E9628",
      name: "V_Strike_99",
      event: "Rank Up Challenge",
      viewers: "856",
    },
  ];

  return (
    <section className="max-w-7xl mx-auto px-6 py-12 mb-16 md:mb-24">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 md:mb-12 border-b border-slate-100 pb-6 gap-4 sm:gap-0">
        <div className="flex items-center gap-3 md:gap-4">
          <span className="w-3 h-3 rounded-full bg-red-600 animate-pulse" />
          <h2 className="text-2xl md:text-4xl font-bold tracking-tight font-heading">Live on oneVoneStudios</h2>
        </div>
        <button className="text-sm md:text-base font-bold font-heading uppercase tracking-wider flex items-center gap-2 text-primary hover:text-foreground transition-colors">
          View All <ArrowRight className="w-4 h-4 md:w-5 md:h-5" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {streams.map((stream, index) => (
          <StreamCard key={index} {...stream} />
        ))}
      </div>
    </section>
  );
};

export default LiveSection;
