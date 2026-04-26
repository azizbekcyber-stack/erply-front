import { Card } from "../ui/Card";
import { TrendingUp, Package, Factory, Shield, DollarSign, Users, ShoppingCart, Banknote } from "lucide-react";

const nodes = [
  { id: 1, name: "Talab", icon: TrendingUp, x: 200, y: 50, status: "healthy" },
  { id: 2, name: "Taklif", icon: Users, x: 350, y: 100, status: "healthy" },
  { id: 3, name: "Inventar", icon: Package, x: 450, y: 180, status: "attention" },
  { id: 4, name: "Ishlab chiqarish", icon: Factory, x: 400, y: 290, status: "healthy" },
  { id: 5, name: "Sifat", icon: Shield, x: 280, y: 340, status: "healthy" },
  { id: 6, name: "Tan narx", icon: DollarSign, x: 150, y: 290, status: "healthy" },
  { id: 7, name: "Sotuvlar", icon: ShoppingCart, x: 100, y: 180, status: "healthy" },
  { id: 8, name: "Mijozlar", icon: Users, x: 50, y: 100, status: "healthy" },
  { id: 9, name: "Naqd pul", icon: Banknote, x: 200, y: 370, status: "healthy" },
];

const connections = [
  [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 1], [5, 9]
];

export function BrainNetwork() {
  return (
    <Card className="shadow-[0_4px_6px_-1px_rgba(11,31,58,0.08),0_2px_4px_-2px_rgba(11,31,58,0.08)] h-full">
      <div className="mb-4">
        <h2 className="text-xl font-bold text-navy-900 mb-1" style={{ fontFamily: 'Manrope' }}>
          Fabrika Digital Brain
        </h2>
        <div className="flex items-center gap-4 text-sm text-text-secondary">
          <span>9 ta tugun</span>
          <span>•</span>
          <span>Real vaqt</span>
          <span>•</span>
          <span className="text-success-600">2 daq oldin yangilangan</span>
        </div>
      </div>

      {/* Network Visualization */}
      <div className="relative h-[420px] bg-cream-50 rounded-[14px] overflow-hidden">
        <svg className="absolute inset-0 w-full h-full">
          {/* Draw connections */}
          {connections.map(([fromId, toId], index) => {
            const from = nodes.find(n => n.id === fromId);
            const to = nodes.find(n => n.id === toId);
            if (!from || !to) return null;

            return (
              <g key={index}>
                <line
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                  stroke="#DBEAFE"
                  strokeWidth="2"
                  className="animate-pulse"
                  style={{ animationDuration: "3s", animationDelay: `${index * 0.2}s` }}
                />
                {/* Animated dot moving along the line */}
                <circle r="3" fill="#2563EB" className="animate-pulse">
                  <animateMotion
                    dur="4s"
                    repeatCount="indefinite"
                    begin={`${index * 0.3}s`}
                  >
                    <mpath href={`#path-${index}`} />
                  </animateMotion>
                </circle>
                <path
                  id={`path-${index}`}
                  d={`M ${from.x} ${from.y} L ${to.x} ${to.y}`}
                  fill="none"
                  stroke="none"
                />
              </g>
            );
          })}
        </svg>

        {/* Draw nodes */}
        {nodes.map((node) => (
          <div
            key={node.id}
            className="absolute group cursor-pointer"
            style={{
              left: node.x - 30,
              top: node.y - 30,
            }}
          >
            <div
              className={`
                w-14 h-14 rounded-full flex items-center justify-center
                transition-all duration-200 group-hover:scale-110
                shadow-[0_4px_6px_-1px_rgba(11,31,58,0.08)]
                ${node.status === "healthy" ? "bg-blue-600" : "bg-warning-600"}
              `}
            >
              <node.icon className="w-7 h-7 text-white" />
            </div>
            {/* Pulsing ring */}
            <div
              className={`
                absolute inset-0 w-14 h-14 rounded-full
                ${node.status === "healthy" ? "border-2 border-blue-600" : "border-2 border-warning-600"}
                animate-ping opacity-20
              `}
            />
            {/* Label */}
            <div className="absolute top-16 left-1/2 -translate-x-1/2 whitespace-nowrap">
              <span className="text-xs font-medium text-navy-900 bg-card px-2 py-1 rounded-[6px] shadow-[0_1px_2px_0_rgba(11,31,58,0.08)]">
                {node.name}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Status summary */}
      <div className="mt-4 flex items-center gap-4 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-success-600 rounded-full"></div>
          <span className="text-text-secondary">8 ta tugun sog'lom</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-warning-600 rounded-full"></div>
          <span className="text-text-secondary">1 ta diqqat talab qiladi</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-danger-600 rounded-full"></div>
          <span className="text-text-secondary">0 ta tanazzul</span>
        </div>
      </div>
    </Card>
  );
}
