import { Gamepad2 } from "lucide-react";

const FloatingButton = () => {
  return (
    <div className="fixed bottom-10 right-10 z-50">
      <button className="bg-primary text-white p-5 rounded-full shadow-2xl shadow-primary/40 hover:scale-110 active:scale-95 transition-all flex items-center justify-center border-4 border-white">
        <Gamepad2 className="w-8 h-8" />
      </button>
    </div>
  );
};

export default FloatingButton;
